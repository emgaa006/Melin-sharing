import { describe, expect, it } from "vitest";
import { seasonalNudge } from "@/lib/season";

const at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d, 10));

describe("seasonalNudge", () => {
  it("counts down to Christmas Eve in December", () => {
    expect(seasonalNudge(at(2026, 12, 20))).toEqual({ text: "Christmas Eve is in 4 days.", occasion: "christmas" });
    expect(seasonalNudge(at(2026, 12, 23)).text).toBe("Christmas Eve is tomorrow.");
  });

  it("knows when it is Christmas Eve and Christmas Day", () => {
    expect(seasonalNudge(at(2026, 12, 24)).text).toBe("It's Christmas Eve. There's still time.");
    expect(seasonalNudge(at(2026, 12, 25)).occasion).toBe("christmas");
  });

  it("switches to New Year after Christmas", () => {
    expect(seasonalNudge(at(2026, 12, 27))).toEqual({ text: "New Year's Eve is in 4 days.", occasion: "newyear" });
    expect(seasonalNudge(at(2026, 12, 31)).text).toBe("It's New Year's Eve.");
  });

  it("counts down to Valentine's Day in the new year", () => {
    expect(seasonalNudge(at(2027, 1, 10))).toEqual({ text: "Valentine's Day is in 35 days.", occasion: "love" });
    expect(seasonalNudge(at(2027, 2, 14)).text).toBe("It's Valentine's Day.");
  });

  it("falls back to a general line the rest of the year", () => {
    expect(seasonalNudge(at(2027, 6, 1)).occasion).toBe("birthday");
  });
});
