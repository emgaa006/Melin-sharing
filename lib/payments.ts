import Stripe from "stripe";
import { getGift, markPremium } from "./gifts-repo";
import { priceConfig } from "./site";
import type { Store } from "./storage";

export { priceConfig } from "./site";

interface SessionLike {
  id: string;
  payment_status: string;
  client_reference_id: string | null;
  metadata?: Record<string, string> | null;
}

/** The slice of the Stripe client this app uses (lets tests pass a fake). */
export interface StripeLike {
  checkout: {
    sessions: {
      create(params: Record<string, unknown>): Promise<{ id: string; url: string | null }>;
      retrieve(id: string): Promise<SessionLike>;
      expire?(id: string): Promise<unknown>;
    };
  };
}

export function paymentsEnabled(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  if (!client) client = new Stripe(key, { appInfo: { name: "Tinybow" } });
  return client;
}

export function stripeLike(): StripeLike {
  return getStripe() as unknown as StripeLike;
}

/** The Checkout Session every Premium purchase uses (also exercised by the owner's self-test). */
export function checkoutParams(opts: { giftId: string; origin: string }): Record<string, unknown> {
  const price = priceConfig();
  return {
    mode: "payment",
    client_reference_id: opts.giftId,
    metadata: { giftId: opts.giftId },
    payment_intent_data: { metadata: { giftId: opts.giftId } },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: price.currency,
          unit_amount: price.cents,
          product_data: {
            name: "Tinybow Premium gift",
            description: "Photos, a countdown, more pages and no branding, for one gift. Yours to keep.",
          },
        },
      },
    ],
    allow_promotion_codes: true,
    success_url: `${opts.origin}/api/checkout/confirm?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.origin}/manage/${opts.giftId}?canceled=1`,
  };
}

export async function createCheckout(
  stripe: StripeLike,
  opts: { giftId: string; origin: string },
): Promise<{ url: string }> {
  const session = await stripe.checkout.sessions.create(checkoutParams(opts));
  if (!session.url) throw new Error("Stripe did not return a checkout link");
  return { url: session.url };
}

export function keyMode(key: string | undefined): { mode: "none" | "test" | "live" | "unknown"; restricted: boolean } {
  if (!key) return { mode: "none", restricted: false };
  const m = /^(sk|rk)_(test|live)_/.exec(key);
  if (!m) return { mode: "unknown", restricted: false };
  return { mode: m[2] as "test" | "live", restricted: m[1] === "rk" };
}

const maskKeys = (text: string) => text.replace(/\b([sr]k)_(test|live)_[A-Za-z0-9*]+/g, "$1_$2_…");

/** Matches no gift id, so a session made by the self-test can never unlock anything. */
const SELF_TEST_REFERENCE = "self-test";

export interface PaymentsHealth {
  enabled: boolean;
  mode: ReturnType<typeof keyMode>["mode"];
  restricted: boolean;
  webhook: boolean;
  /** true: Stripe accepted the same Checkout Session a buyer gets; false: it refused; null: not tried */
  checkout: boolean | null;
  ok: boolean;
  error: string | null;
}

/**
 * Owner self-test for payments: creates the exact Checkout Session a buyer would get,
 * tied to no gift, and expires it straight away. Never returns the key itself.
 */
export async function paymentsHealth(stripe: StripeLike | null, origin: string): Promise<PaymentsHealth> {
  const key = process.env.STRIPE_SECRET_KEY;
  const h: PaymentsHealth = {
    enabled: Boolean(key),
    ...keyMode(key),
    webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    checkout: null,
    ok: false,
    error: null,
  };
  if (!key) return h;
  try {
    const client = stripe ?? stripeLike();
    const session = await client.checkout.sessions.create(checkoutParams({ giftId: SELF_TEST_REFERENCE, origin }));
    h.checkout = true;
    if (client.checkout.sessions.expire) await client.checkout.sessions.expire(session.id).catch(() => undefined);
  } catch (e) {
    h.checkout = false;
    h.error = maskKeys(e instanceof Error ? `${e.name}: ${e.message}` : String(e)).slice(0, 400);
  }
  h.ok = h.checkout === true && h.webhook;
  return h;
}

const isPaid = (s: SessionLike) => s.payment_status === "paid" || s.payment_status === "no_payment_required";

async function unlockFromSession(store: Store, s: SessionLike): Promise<{ giftId: string; unlocked: boolean } | null> {
  const giftId = s.client_reference_id || s.metadata?.giftId;
  if (!giftId) return null;
  const gift = await getGift(store, giftId);
  if (!gift) return null;
  if (!isPaid(s)) return { giftId, unlocked: gift.premium };
  await markPremium(store, giftId, s.id);
  return { giftId, unlocked: true };
}

/** Called when the buyer returns from Stripe. Never trusts the URL: asks Stripe. */
export async function confirmCheckout(
  stripe: StripeLike,
  store: Store,
  sessionId: string,
): Promise<{ giftId: string; unlocked: boolean } | null> {
  if (!/^cs_[A-Za-z0-9_]{1,200}$/.test(sessionId)) return null;
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  return unlockFromSession(store, session);
}

export interface WebhookEventLike {
  type: string;
  data: { object: unknown };
}

export async function handleWebhookEvent(store: Store, event: WebhookEventLike): Promise<void> {
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return;
  }
  await unlockFromSession(store, event.data.object as SessionLike);
}
