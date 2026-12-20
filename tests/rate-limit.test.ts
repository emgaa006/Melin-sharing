import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("allows the limit, then blocks until the window passes", () => {
    const allow = createRateLimiter();
    const t0 = 1_000_000;
    expect(allow("ip", 2, 1000, t0)).toBe(true);
    expect(allow("ip", 2, 1000, t0 + 1)).toBe(true);
    expect(allow("ip", 2, 1000, t0 + 2)).toBe(false);
    expect(allow("other", 2, 1000, t0 + 2)).toBe(true);
    expect(allow("ip", 2, 1000, t0 + 1001)).toBe(true);
  });
});
