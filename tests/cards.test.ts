import { describe, expect, it } from "vitest";
import { buildCards } from "@/lib/cards";
import { publicView } from "@/lib/gating";
import { coupons, makeStored, memories, reasons } from "./helpers";

const kinds = (cards: ReturnType<typeof buildCards>) =>
  cards.map((c) => (c.kind === "memory" ? `memory${c.index}` : c.kind));

describe("buildCards", () => {
  it("shows only the cover and finale for a names-only gift", () => {
    expect(kinds(buildCards(publicView(makeStored())))).toEqual(["cover", "finale"]);
  });

  it("orders a full gift cover, memories, reasons, letter, coupons, song, finale", () => {
    const g = makeStored({
      memories: memories(2),
      reasons: reasons(2),
      coupons: coupons(1),
      letter: "Dear Anna",
      song: { url: "https://open.spotify.com/track/abc" },
    });
    expect(kinds(buildCards(publicView(g)))).toEqual([
      "cover",
      "memory0",
      "memory1",
      "reasons",
      "letter",
      "coupons",
      "song",
      "finale",
    ]);
  });

  it("skips a memory with no title and no text", () => {
    const g = makeStored({
      memories: [
        { id: "emptyx", emoji: "", title: "", text: "" },
        { id: "fullxx", emoji: "", title: "Rome", text: "" },
      ],
    });
    expect(kinds(buildCards(publicView(g)))).toEqual(["cover", "memory1", "finale"]);
  });
});
