import { describe, expect, it } from "vitest";
import { hashToken, isGiftId, newEditToken, newGiftId, tokenMatches } from "@/lib/tokens";

describe("tokens", () => {
  it("makes 12-character gift ids without look-alike characters", () => {
    for (let i = 0; i < 50; i++) expect(newGiftId()).toMatch(/^[2-9a-hjkmnp-z]{12}$/);
  });

  it("makes long edit tokens", () => {
    expect(newEditToken().length).toBe(32);
    expect(newEditToken()).not.toBe(newEditToken());
  });

  it("stores a hash that differs from the token", () => {
    const t = newEditToken();
    expect(hashToken(t)).not.toBe(t);
    expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("matches only the right token", () => {
    const t = newEditToken();
    const h = hashToken(t);
    expect(tokenMatches(t, h)).toBe(true);
    expect(tokenMatches(newEditToken(), h)).toBe(false);
    expect(tokenMatches(null, h)).toBe(false);
    expect(tokenMatches("", h)).toBe(false);
  });

  it("recognises gift ids", () => {
    expect(isGiftId(newGiftId())).toBe(true);
    expect(isGiftId("../etc/passwd")).toBe(false);
    expect(isGiftId("demo")).toBe(false);
  });
});
