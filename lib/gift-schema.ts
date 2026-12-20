import { z } from "zod";
import { MELODY_IDS } from "./melodies";
import { OCCASION_IDS, OCCASIONS } from "./occasions";

export const LIMITS = {
  free: { memories: 3, reasons: 5, coupons: 3, photos: 0 },
  premium: { memories: 12, reasons: 12, coupons: 12, photos: 10 },
} as const;

export const TEXT = {
  name: 40,
  headline: 80,
  intro: 280,
  memoryTitle: 60,
  memoryText: 400,
  reasonsTitle: 60,
  reason: 100,
  couponTitle: 60,
  couponNote: 120,
  letter: 2500,
  signoff: 40,
  emoji: 16,
} as const;

export const SONG_HOSTS = [
  "open.spotify.com",
  "spotify.link",
  "music.apple.com",
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "soundcloud.com",
  "on.soundcloud.com",
  "tidal.com",
  "listen.tidal.com",
  "deezer.com",
  "www.deezer.com",
];

// Control characters (keeping \t \n \r, handled below) and bidi overrides used for spoofing.
// Zero-width joiners stay: emoji sequences need them.
const UNSAFE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;

export function cleanText(input: string, multiline: boolean): string {
  let s = input.replace(/\r\n?/g, "\n").replace(UNSAFE, "").replace(/\t/g, " ");
  if (multiline) {
    s = s.replace(/\n{4,}/g, "\n\n\n");
  } else {
    s = s.replace(/\s*\n\s*/g, " ");
  }
  return s.trim();
}

const text = (max: number, opts: { multiline?: boolean; min?: number } = {}) =>
  z
    .string()
    .transform((s) => cleanText(s, !!opts.multiline))
    .pipe(z.string().min(opts.min ?? 0).max(max));

const itemId = z.string().regex(/^[a-z0-9]{4,12}$/, "Invalid item id");

const memorySchema = z.object({
  id: itemId,
  emoji: text(TEXT.emoji).default(""),
  title: text(TEXT.memoryTitle).default(""),
  text: text(TEXT.memoryText, { multiline: true }).default(""),
});

const couponSchema = z.object({
  id: itemId,
  emoji: text(TEXT.emoji).default(""),
  title: text(TEXT.couponTitle).default(""),
  note: text(TEXT.couponNote).default(""),
});

const songSchema = z
  .object({ url: z.string().max(500) })
  .nullable()
  .optional()
  .transform((v, ctx) => {
    if (!v) return null;
    let raw = v.url.trim();
    if (!raw) return null;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) raw = `https://${raw}`;
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      ctx.addIssue({ code: "custom", message: "The song link doesn't look like a link" });
      return z.NEVER;
    }
    if (url.protocol !== "https:" || !SONG_HOSTS.includes(url.hostname.toLowerCase())) {
      ctx.addIssue({
        code: "custom",
        message: "Song links can come from Spotify, Apple Music, YouTube, SoundCloud, Tidal or Deezer",
      });
      return z.NEVER;
    }
    return { url: url.toString() };
  });

const revealSchema = z
  .union([z.literal(""), z.iso.datetime({ offset: true })])
  .nullable()
  .optional()
  .transform((v) => (v ? v : null));

export const GiftContentSchema = z
  .object({
    occasion: z.enum(OCCASION_IDS),
    to: text(TEXT.name, { min: 1 }),
    from: text(TEXT.name, { min: 1 }),
    headline: text(TEXT.headline).default(""),
    intro: text(TEXT.intro, { multiline: true }).default(""),
    memories: z.array(memorySchema).max(LIMITS.premium.memories).default([]),
    reasonsTitle: text(TEXT.reasonsTitle).default(""),
    reasons: z.array(text(TEXT.reason)).max(LIMITS.premium.reasons).default([]),
    coupons: z.array(couponSchema).max(LIMITS.premium.coupons).default([]),
    letter: text(TEXT.letter, { multiline: true }).default(""),
    signoff: text(TEXT.signoff).default(""),
    song: songSchema,
    revealAt: revealSchema,
    melody: z.enum([...MELODY_IDS, "none"]).optional(),
  })
  .transform((g) => ({
    ...g,
    reasons: g.reasons.filter(Boolean),
    coupons: g.coupons.filter((c) => c.title),
    melody: g.melody ?? OCCASIONS[g.occasion].melody,
  }));

export type GiftContent = z.output<typeof GiftContentSchema>;
export type Memory = GiftContent["memories"][number];
export type Coupon = GiftContent["coupons"][number];

export interface StoredGift extends GiftContent {
  id: string;
  premium: boolean;
  createdAt: string;
  updatedAt: string;
  openedAt: string | null;
  paidAt: string | null;
  stripeSessionId: string | null;
  /** slot ("cover" or a memory id) -> photo key */
  photoSlots: Record<string, string>;
  editTokenHash: string;
  reports: number;
}

export type ParseResult = { ok: true; data: GiftContent } | { ok: false; error: string };

export function parseGiftContent(input: unknown): ParseResult {
  const r = GiftContentSchema.safeParse(input);
  if (r.success) return { ok: true, data: r.data };
  const issue = r.error.issues[0];
  const where = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
  return { ok: false, error: `${where}${issue?.message ?? "Invalid gift"}` };
}
