import { describe, expect, it } from "vitest";
import { publicView } from "@/lib/gating";
import { coupons, makeStored, memories, reasons } from "./helpers";

const rich = {
  memories: memories(5),
  reasons: reasons(7),
  coupons: coupons(5),
  revealAt: "2026-12-24T18:00:00+01:00",
  photoSlots: { cover: "cover-aaaa.jpg", mem1x: "mem1x-bbbb.jpg" },
};

describe("publicView", () => {
  it("limits a free gift to 3 memories, 5 reasons and 3 coupons", () => {
    const v = publicView(makeStored(rich));
    expect(v.memories).toHaveLength(3);
    expect(v.reasons).toHaveLength(5);
    expect(v.coupons).toHaveLength(3);
  });

  it("ignores the reveal time and photos on a free gift and shows branding", () => {
    const v = publicView(makeStored(rich));
    expect(v.revealAt).toBe(null);
    expect(v.coverPhotoUrl).toBeUndefined();
    expect(v.memories.some((m) => m.photoUrl)).toBe(false);
    expect(v.branding).toBe(true);
  });

  it("keeps everything on a premium gift and hides branding", () => {
    const v = publicView(makeStored({ ...rich, premium: true }));
    expect(v.memories).toHaveLength(5);
    expect(v.reasons).toHaveLength(7);
    expect(v.coupons).toHaveLength(5);
    expect(v.revealAt).toBe("2026-12-24T18:00:00+01:00");
    expect(v.branding).toBe(false);
  });

  it("builds photo URLs for a premium gift", () => {
    const v = publicView(makeStored({ ...rich, premium: true }));
    expect(v.coverPhotoUrl).toBe("/api/photo/abcdefghjkmn/cover-aaaa.jpg");
    expect(v.memories[1].photoUrl).toBe("/api/photo/abcdefghjkmn/mem1x-bbbb.jpg");
    expect(v.memories[0].photoUrl).toBeUndefined();
  });

  it("never exposes the edit token hash or report count", () => {
    const v = publicView(makeStored(rich)) as unknown as Record<string, unknown>;
    expect(v.editTokenHash).toBeUndefined();
    expect(v.reports).toBeUndefined();
    expect(v.stripeSessionId).toBeUndefined();
  });
});

import { ownerView } from "@/lib/gating";

describe("ownerView", () => {
  it("hides the token hash and report count but keeps edit details", () => {
    const g = makeStored({ ...rich, premium: true, openedAt: "2026-12-24T18:03:00.000Z" });
    const v = ownerView(g) as unknown as Record<string, unknown>;
    expect(v.editTokenHash).toBeUndefined();
    expect(v.reports).toBeUndefined();
    expect(v.openedAt).toBe("2026-12-24T18:03:00.000Z");
    expect((v.memories as unknown[]).length).toBe(5);
  });

  it("lists a URL for every photo slot", () => {
    const v = ownerView(makeStored({ ...rich, premium: true }));
    expect(v.photoUrls).toEqual({
      cover: "/api/photo/abcdefghjkmn/cover-aaaa.jpg",
      mem1x: "/api/photo/abcdefghjkmn/mem1x-bbbb.jpg",
    });
  });
});
