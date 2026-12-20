import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { keyMode, paymentsHealth, type StripeLike } from "@/lib/payments";

function fake(fail?: Error) {
  const created: Record<string, unknown>[] = [];
  const expired: string[] = [];
  const stripe: StripeLike = {
    checkout: {
      sessions: {
        async create(params) {
          if (fail) throw fail;
          created.push(params);
          return { id: "cs_test_health", url: "https://checkout.stripe.com/c/pay/cs_test_health" };
        },
        async retrieve() {
          throw new Error("not used");
        },
        async expire(id) {
          expired.push(id);
          return { id };
        },
      },
    },
  };
  return { stripe, created, expired };
}

const env = { ...process.env };
beforeEach(() => {
  delete process.env.STRIPE_SECRET_KEY;
  delete process.env.STRIPE_WEBHOOK_SECRET;
  delete process.env.PREMIUM_PRICE_CENTS;
  delete process.env.PREMIUM_CURRENCY;
});
afterEach(() => {
  process.env = { ...env };
});

describe("keyMode", () => {
  it("reads test or live, and restricted or full access, from the key prefix", () => {
    expect(keyMode("rk_test_abc")).toEqual({ mode: "test", restricted: true });
    expect(keyMode("sk_live_abc")).toEqual({ mode: "live", restricted: false });
    expect(keyMode("pk_live_abc")).toEqual({ mode: "unknown", restricted: false });
    expect(keyMode(undefined)).toEqual({ mode: "none", restricted: false });
  });
});

describe("paymentsHealth", () => {
  it("reports payments as off without a key and never calls Stripe", async () => {
    const { stripe, created } = fake();
    const h = await paymentsHealth(stripe, "https://x.example");
    expect(h).toEqual({ enabled: false, mode: "none", restricted: false, webhook: false, checkout: null, ok: false, error: null });
    expect(created).toHaveLength(0);
  });

  it("creates the same checkout a buyer gets, for no real gift, then expires it", async () => {
    process.env.STRIPE_SECRET_KEY = "rk_test_123";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_123";
    const { stripe, created, expired } = fake();
    const h = await paymentsHealth(stripe, "https://x.example");
    expect(h).toEqual({ enabled: true, mode: "test", restricted: true, webhook: true, checkout: true, ok: true, error: null });
    const p = created[0] as Record<string, any>;
    expect(p.mode).toBe("payment");
    expect(p.line_items[0].price_data.unit_amount).toBe(499);
    expect(p.client_reference_id).not.toMatch(/^[2-9a-hjkmnp-z]{12}$/);
    expect(expired).toEqual(["cs_test_health"]);
  });

  it("is not ok until the webhook secret is set", async () => {
    process.env.STRIPE_SECRET_KEY = "rk_live_123";
    const h = await paymentsHealth(fake().stripe, "https://x.example");
    expect(h).toMatchObject({ mode: "live", checkout: true, webhook: false, ok: false });
  });

  it("passes on Stripe's explanation without echoing the key", async () => {
    process.env.STRIPE_SECRET_KEY = "rk_live_secretvalue123";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_123";
    const err = new Error(
      "The provided key 'rk_live_secretvalue123' does not have the required permissions for this endpoint. Having the 'rak_price_write' permission would allow this request to continue.",
    );
    err.name = "StripePermissionError";
    const h = await paymentsHealth(fake(err).stripe, "https://x.example");
    expect(h).toMatchObject({ enabled: true, checkout: false, ok: false });
    expect(h.error).toContain("StripePermissionError");
    expect(h.error).toContain("rak_price_write");
    expect(h.error).not.toContain("secretvalue123");
  });
});
