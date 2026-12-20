import { describe, expect, it } from "vitest";
import { draftToPreview, emptyDraft, fromOwnerGift, isoToLocalInput, newItemId, premiumUsage, toContent } from "@/lib/draft";
import { ownerView } from "@/lib/gating";
import { parseGiftContent } from "@/lib/gift-schema";
import { makeStored, memories } from "./helpers";

describe("draft helpers", () => {
  it("makes item ids the API accepts", () => {
    for (let i = 0; i < 20; i++) expect(newItemId()).toMatch(/^[a-z0-9]{4,12}$/);
  });

  it("turns an empty draft with names into valid content", () => {
    const d = { ...emptyDraft("christmas"), to: "Anna", from: "Emil" };
    const r = parseGiftContent(toContent(d));
    expect(r.ok).toBe(true);
  });

  it("sends no song and no reveal time when they are blank", () => {
    const c = toContent({ ...emptyDraft(), to: "A", from: "B" }) as Record<string, unknown>;
    expect(c.song).toBe(null);
    expect(c.revealAt).toBe(null);
  });

  it("converts a song link and a local reveal time", () => {
    const c = toContent({
      ...emptyDraft(),
      to: "A",
      from: "B",
      songUrl: "https://open.spotify.com/track/x",
      revealAt: "2026-12-24T18:00",
    }) as Record<string, unknown>;
    expect(c.song).toEqual({ url: "https://open.spotify.com/track/x" });
    expect(c.revealAt).toBe(new Date("2026-12-24T18:00").toISOString());
  });

  it("fills the reasons title from the relationship when left blank", () => {
    const c = toContent({ ...emptyDraft("christmas"), relationship: "colleague", to: "A", from: "B" }) as Record<string, unknown>;
    expect(c.reasonsTitle).toBe("Things I appreciate about you");
  });

  it("keeps an occasion-specific reasons title for thank-you gifts", () => {
    const c = toContent({ ...emptyDraft("thanks"), relationship: "partner", to: "A", from: "B" }) as Record<string, unknown>;
    expect(c.reasonsTitle).toBe("Things I'm grateful for");
  });

  it("lists nothing for a draft within the free limits", () => {
    expect(premiumUsage({ ...emptyDraft(), memories: memories(3) }, 0)).toEqual([]);
  });

  it("lists the premium features a draft uses", () => {
    const usage = premiumUsage({ ...emptyDraft(), memories: memories(4), revealAt: "2026-12-24T18:00" }, 2);
    expect(usage).toContain("2 photos");
    expect(usage).toContain("a countdown");
    expect(usage).toContain("4 memories");
  });

  it("formats an ISO time for a datetime-local input", () => {
    const iso = new Date(2026, 11, 24, 18, 5).toISOString();
    expect(isoToLocalInput(iso)).toBe("2026-12-24T18:05");
  });

  it("loads an existing gift back into a draft", () => {
    const g = ownerView(makeStored({ letter: "Hi", memories: memories(2), song: { url: "https://youtu.be/x" } }));
    const d = fromOwnerGift(g);
    expect(d.letter).toBe("Hi");
    expect(d.memories).toHaveLength(2);
    expect(d.songUrl).toBe("https://youtu.be/x");
  });

  it("previews everything with a default headline and local photos", () => {
    const d = { ...emptyDraft("birthday"), to: "Sam", from: "Kim", memories: memories(4) };
    const p = draftToPreview(d, { mem1x: "blob:one", cover: "blob:cover" });
    expect(p.headline).toBe("Happy birthday, Sam!");
    expect(p.memories).toHaveLength(4);
    expect(p.memories[1].photoUrl).toBe("blob:one");
    expect(p.coverPhotoUrl).toBe("blob:cover");
  });
});
