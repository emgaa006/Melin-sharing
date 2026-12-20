import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createGift, getGift } from "@/lib/gifts-repo";
import { confirmCheckout, createCheckout, handleWebhookEvent, priceConfig, type StripeLike } from "@/lib/payments";
import { createFsStore, type Store } from "@/lib/storage";
import { makeContent } from "./helpers";

type Session = { id: string; payment_status: string; client_reference_id: string | null; metadata?: Record<string, string> };

function fakeStripe(sessions: Record<string, Session> = {}) {
  const created: Record<string, unknown>[] = [];
  const retrieved: string[] = [];
  const stripe: StripeLike = {
    checkout: {
      sessions: {
        async create(params) {
          created.push(params);
          return { id: "cs_test_new", url: "https://checkout.stripe.com/c/pay/cs_test_new" };
        },
        async retrieve(id) {
          retrieved.push(id);
          const s = sessions[id];
          if (!s) throw new Error("No such checkout session");
          return s;
        },
      },
    },
  };
  return { stripe, created, retrieved };
}

let dir: string;
let store: Store;
const env = { ...process.env };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "tinybow-pay-"));
  store = createFsStore(dir);
  delete process.env.PREMIUM_PRICE_CENTS;
  delete process.env.PREMIUM_CURRENCY;
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  process.env = { ...env };
});

describe("createCheckout", () => {
  it("asks Stripe for a $4.99 one-off payment tied to the gift", async () => {
    const { stripe, created } = fakeStripe();
    const r = await createCheckout(stripe, { giftId: "abcdefghjkmn", origin: "https://tinybow.example" });
    expect(r.url).toBe("https://checkout.stripe.com/c/pay/cs_test_new");
    const p = created[0] as Record<string, any>;
    expect(p.mode).toBe("payment");
    expect(p.client_reference_id).toBe("abcdefghjkmn");
    expect(p.metadata.giftId).toBe("abcdefghjkmn");
    expect(p.allow_promotion_codes).toBe(true);
    expect(p.line_items[0].price_data.unit_amount).toBe(499);
    expect(p.line_items[0].price_data.currency).toBe("usd");
    expect(p.success_url).toBe("https://tinybow.example/api/checkout/confirm?session_id={CHECKOUT_SESSION_ID}");
    expect(p.cancel_url).toBe("https://tinybow.example/manage/abcdefghjkmn?canceled=1");
  });

  it("uses the price and currency from the environment", async () => {
    process.env.PREMIUM_PRICE_CENTS = "699";
    process.env.PREMIUM_CURRENCY = "EUR";
    const { stripe, created } = fakeStripe();
    await createCheckout(stripe, { giftId: "abcdefghjkmn", origin: "https://x.example" });
    const p = created[0] as Record<string, any>;
    expect(p.line_items[0].price_data.unit_amount).toBe(699);
    expect(p.line_items[0].price_data.currency).toBe("eur");
    expect(priceConfig().label).toBe("€6.99");
  });

  it("falls back to $4.99 when the configured price is nonsense", () => {
    process.env.PREMIUM_PRICE_CENTS = "-5";
    expect(priceConfig()).toEqual({ cents: 499, currency: "usd", label: "$4.99" });
  });
});

describe("confirmCheckout", () => {
  it("unlocks a paid gift and stores the session id", async () => {
    const { gift } = await createGift(store, makeContent());
    const { stripe } = fakeStripe({ cs_1: { id: "cs_1", payment_status: "paid", client_reference_id: gift.id } });
    expect(await confirmCheckout(stripe, store, "cs_1")).toEqual({ giftId: gift.id, unlocked: true });
    const g = await getGift(store, gift.id);
    expect(g?.premium).toBe(true);
    expect(g?.stripeSessionId).toBe("cs_1");
  });

  it("leaves an unpaid gift free", async () => {
    const { gift } = await createGift(store, makeContent());
    const { stripe } = fakeStripe({ cs_2: { id: "cs_2", payment_status: "unpaid", client_reference_id: gift.id } });
    expect(await confirmCheckout(stripe, store, "cs_2")).toEqual({ giftId: gift.id, unlocked: false });
    expect((await getGift(store, gift.id))?.premium).toBe(false);
  });

  it("unlocks when a 100% promotion code means no payment was required", async () => {
    const { gift } = await createGift(store, makeContent());
    const { stripe } = fakeStripe({
      cs_3: { id: "cs_3", payment_status: "no_payment_required", client_reference_id: gift.id },
    });
    expect((await confirmCheckout(stripe, store, "cs_3"))?.unlocked).toBe(true);
  });

  it("returns null for a session about a gift that does not exist", async () => {
    const { stripe } = fakeStripe({ cs_4: { id: "cs_4", payment_status: "paid", client_reference_id: "abcdefghjkmn" } });
    expect(await confirmCheckout(stripe, store, "cs_4")).toBe(null);
  });

  it("keeps the first payment time when the same session is confirmed twice", async () => {
    const { gift } = await createGift(store, makeContent());
    const { stripe } = fakeStripe({ cs_5: { id: "cs_5", payment_status: "paid", client_reference_id: gift.id } });
    await confirmCheckout(stripe, store, "cs_5");
    const first = (await getGift(store, gift.id))?.paidAt;
    await new Promise((r) => setTimeout(r, 5));
    expect(await confirmCheckout(stripe, store, "cs_5")).toEqual({ giftId: gift.id, unlocked: true });
    expect((await getGift(store, gift.id))?.paidAt).toBe(first);
  });

  it("does not call Stripe for a malformed session id", async () => {
    const { stripe, retrieved } = fakeStripe();
    expect(await confirmCheckout(stripe, store, "../../x")).toBe(null);
    expect(retrieved).toEqual([]);
  });
});

describe("handleWebhookEvent", () => {
  it("unlocks the gift on a completed, paid checkout", async () => {
    const { gift } = await createGift(store, makeContent());
    await handleWebhookEvent(store, {
      type: "checkout.session.completed",
      data: { object: { id: "cs_6", payment_status: "paid", client_reference_id: gift.id } },
    });
    expect((await getGift(store, gift.id))?.premium).toBe(true);
  });

  it("ignores other events", async () => {
    const { gift } = await createGift(store, makeContent());
    await handleWebhookEvent(store, {
      type: "checkout.session.expired",
      data: { object: { id: "cs_7", payment_status: "unpaid", client_reference_id: gift.id } },
    });
    expect((await getGift(store, gift.id))?.premium).toBe(false);
  });
});
