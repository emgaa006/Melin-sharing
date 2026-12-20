import { describe, expect, it } from "vitest";
import { mix, withAlpha } from "@/lib/color";

describe("color helpers", () => {
  it("mixes two colors", () => {
    expect(mix("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mix("#d62839", "#ffffff", 0)).toBe("#d62839");
    expect(mix("#d62839", "#ffffff", 1)).toBe("#ffffff");
  });

  it("adds alpha", () => {
    expect(withAlpha("#ff0000", 0.5)).toBe("rgba(255, 0, 0, 0.5)");
  });
});

import { readableOn } from "@/lib/color";

describe("readableOn", () => {
  it("picks dark text on light colors and light text on dark colors", () => {
    expect(readableOn("#ffffff")).toBe("#1c1712");
    expect(readableOn("#f3d27e")).toBe("#1c1712");
    expect(readableOn("#0a0f2c")).toBe("#ffffff");
    expect(readableOn("#6a5cff")).toBe("#ffffff");
  });
});
