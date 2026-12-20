import type { GiftContent, StoredGift } from "@/lib/gift-schema";

export function makeContent(overrides: Partial<GiftContent> = {}): GiftContent {
  return {
    occasion: "christmas",
    to: "Anna",
    from: "Emil",
    headline: "",
    intro: "",
    memories: [],
    reasonsTitle: "",
    reasons: [],
    coupons: [],
    letter: "",
    signoff: "",
    song: null,
    revealAt: null,
    melody: "jingle",
    ...overrides,
  };
}

export function makeStored(overrides: Partial<StoredGift> = {}): StoredGift {
  return {
    ...makeContent(),
    id: "abcdefghjkmn",
    premium: false,
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    openedAt: null,
    paidAt: null,
    stripeSessionId: null,
    photoSlots: {},
    editTokenHash: "hash",
    reports: 0,
    ...overrides,
  };
}

export const memories = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `mem${i}x`, emoji: "✨", title: `Memory ${i}`, text: `Text ${i}` }));
export const coupons = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ id: `cou${i}x`, emoji: "🎟️", title: `Coupon ${i}`, note: "" }));
export const reasons = (n: number) => Array.from({ length: n }, (_, i) => `Reason ${i}`);
