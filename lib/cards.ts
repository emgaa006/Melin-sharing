import type { PublicGift } from "./gating";

export type Card =
  | { kind: "cover" }
  | { kind: "memory"; index: number }
  | { kind: "reasons" }
  | { kind: "letter" }
  | { kind: "coupons" }
  | { kind: "song" }
  | { kind: "finale" };

/** The story a recipient taps through. Empty sections are left out. */
export function buildCards(g: PublicGift): Card[] {
  const cards: Card[] = [{ kind: "cover" }];
  g.memories.forEach((m, index) => {
    if (m.title || m.text || m.photoUrl) cards.push({ kind: "memory", index });
  });
  if (g.reasons.length) cards.push({ kind: "reasons" });
  if (g.letter) cards.push({ kind: "letter" });
  if (g.coupons.length) cards.push({ kind: "coupons" });
  if (g.song) cards.push({ kind: "song" });
  cards.push({ kind: "finale" });
  return cards;
}
