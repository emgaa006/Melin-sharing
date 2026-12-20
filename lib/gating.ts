import { LIMITS, type Coupon, type GiftContent, type StoredGift } from "./gift-schema";
import { OCCASIONS } from "./occasions";

export interface PublicMemory {
  id: string;
  emoji: string;
  title: string;
  text: string;
  photoUrl?: string;
}

export interface PublicGift {
  id: string;
  occasion: GiftContent["occasion"];
  to: string;
  from: string;
  headline: string;
  intro: string;
  memories: PublicMemory[];
  reasonsTitle: string;
  reasons: string[];
  coupons: Coupon[];
  letter: string;
  signoff: string;
  song: { url: string } | null;
  revealAt: string | null;
  melody: GiftContent["melody"];
  premium: boolean;
  /** show the small "Made with Tinybow" line */
  branding: boolean;
  coverPhotoUrl?: string;
}

export function photoUrl(giftId: string, key: string): string {
  return `/api/photo/${giftId}/${encodeURIComponent(key)}`;
}

/** What a recipient is allowed to see. Free gifts are trimmed to the free limits. */
export function publicView(g: StoredGift): PublicGift {
  const limits = g.premium ? LIMITS.premium : LIMITS.free;
  const occasion = OCCASIONS[g.occasion];
  const photo = (slot: string) =>
    g.premium && g.photoSlots[slot] ? photoUrl(g.id, g.photoSlots[slot]) : undefined;

  const view: PublicGift = {
    id: g.id,
    occasion: g.occasion,
    to: g.to,
    from: g.from,
    headline: g.headline || occasion.headline(g.to),
    intro: g.intro,
    memories: g.memories.slice(0, limits.memories).map((m) => {
      const pm: PublicMemory = { id: m.id, emoji: m.emoji, title: m.title, text: m.text };
      const url = photo(m.id);
      if (url) pm.photoUrl = url;
      return pm;
    }),
    reasonsTitle: g.reasonsTitle || occasion.reasonsTitle,
    reasons: g.reasons.slice(0, limits.reasons),
    coupons: g.coupons.slice(0, limits.coupons),
    letter: g.letter,
    signoff: g.signoff || "With love,",
    song: g.song,
    revealAt: g.premium ? g.revealAt : null,
    melody: g.melody,
    premium: g.premium,
    branding: !g.premium,
  };
  const cover = photo("cover");
  if (cover) view.coverPhotoUrl = cover;
  return view;
}

export type OwnerGift = Omit<StoredGift, "editTokenHash" | "reports"> & { photoUrls: Record<string, string> };

/** What the maker sees on their own page: everything except secrets. */
export function ownerView(g: StoredGift): OwnerGift {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { editTokenHash, reports, ...rest } = g;
  const photoUrls: Record<string, string> = {};
  for (const [slot, key] of Object.entries(g.photoSlots)) photoUrls[slot] = photoUrl(g.id, key);
  return { ...rest, photoUrls };
}
