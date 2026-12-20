import { describe, expect, it } from "vitest";
import { parseGiftContent } from "@/lib/gift-schema";

const valid = {
  occasion: "christmas",
  to: "Anna",
  from: "Emil",
  headline: "Merry Christmas, Anna!",
  intro: "A little something.",
  memories: [{ id: "m1abc", emoji: "🎄", title: "Our first Christmas", text: "Snow everywhere." }],
  reasonsTitle: "Things I love about you",
  reasons: ["Your laugh"],
  coupons: [{ id: "c1abc", emoji: "🥞", title: "Breakfast in bed", note: "Any Sunday" }],
  letter: "Dear Anna,\nThank you ❤️",
  signoff: "Love,",
  song: { url: "https://open.spotify.com/track/abc" },
  revealAt: "2026-12-24T18:00:00+01:00",
  melody: "jingle",
};

function parse(over: Record<string, unknown>) {
  return parseGiftContent({ ...valid, ...over });
}

describe("parseGiftContent", () => {
  it("accepts a full valid gift", () => {
    const r = parseGiftContent(valid);
    expect(r.ok).toBe(true);
  });

  it("trims names", () => {
    const r = parse({ to: "  Anna  " });
    expect(r.ok && r.data.to).toBe("Anna");
  });

  it("rejects a recipient name over 40 characters", () => {
    expect(parse({ to: "a".repeat(41) }).ok).toBe(false);
  });

  it("rejects an empty recipient name", () => {
    expect(parse({ to: "   " }).ok).toBe(false);
  });

  it("rejects 13 memories", () => {
    const m = Array.from({ length: 13 }, (_, i) => ({ id: `mem${i}x`, emoji: "", title: "t", text: "" }));
    expect(parse({ memories: m }).ok).toBe(false);
  });

  it("rejects javascript: song links", () => {
    expect(parse({ song: { url: "javascript:alert(1)" } }).ok).toBe(false);
  });

  it("rejects song links from hosts that are not music services", () => {
    expect(parse({ song: { url: "https://evil.example/x" } }).ok).toBe(false);
  });

  it("accepts a Spotify link", () => {
    const r = parse({ song: { url: "https://open.spotify.com/track/abc" } });
    expect(r.ok && r.data.song).toEqual({ url: "https://open.spotify.com/track/abc" });
  });

  it("treats an empty song link as no song", () => {
    const r = parse({ song: { url: "  " } });
    expect(r.ok && r.data.song).toBe(null);
  });

  it("keeps emoji and line breaks in the letter", () => {
    const r = parse({ letter: "Hi 🎄\n\nLove you ❤️" });
    expect(r.ok && r.data.letter).toBe("Hi 🎄\n\nLove you ❤️");
  });

  it("strips control characters", () => {
    const r = parse({ to: "An\u0000na\u0007", letter: "a\u0008b\nc" });
    expect(r.ok && r.data.to).toBe("Anna");
    expect(r.ok && r.data.letter).toBe("ab\nc");
  });

  it("removes line breaks from single-line fields", () => {
    const r = parse({ headline: "Merry\nChristmas" });
    expect(r.ok && r.data.headline).toBe("Merry Christmas");
  });

  it("fills defaults for missing optional fields", () => {
    const r = parseGiftContent({ occasion: "birthday", to: "Sam", from: "Kim" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.memories).toEqual([]);
    expect(r.data.song).toBe(null);
    expect(r.data.revealAt).toBe(null);
    expect(r.data.melody).toBe("birthday");
  });

  it("rejects an unknown occasion", () => {
    expect(parse({ occasion: "halloween" }).ok).toBe(false);
  });

  it("rejects a malformed reveal time", () => {
    expect(parse({ revealAt: "tomorrow" }).ok).toBe(false);
  });

  it("drops reasons that are empty after trimming", () => {
    const r = parse({ reasons: ["  ", "Your laugh"] });
    expect(r.ok && r.data.reasons).toEqual(["Your laugh"]);
  });
});
