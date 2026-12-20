import { describe, expect, it } from "vitest";
import { MELODIES } from "@/lib/melodies";
import { OCCASIONS, OCCASION_IDS } from "@/lib/occasions";

describe("melodies", () => {
  it("uses playable notes and positive lengths", () => {
    for (const [id, m] of Object.entries(MELODIES)) {
      expect(m.notes.length, id).toBeGreaterThan(8);
      for (const [midi, beats] of m.notes) {
        if (midi !== null) {
          expect(midi, id).toBeGreaterThanOrEqual(45);
          expect(midi, id).toBeLessThanOrEqual(96);
        }
        expect(beats, id).toBeGreaterThan(0);
      }
    }
  });

  it("has a melody for every occasion", () => {
    for (const id of OCCASION_IDS) {
      expect(MELODIES[OCCASIONS[id].melody], id).toBeDefined();
    }
  });
});
