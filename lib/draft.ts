import type { OwnerGift, PublicGift } from "./gating";
import { publicView } from "./gating";
import { LIMITS, type StoredGift } from "./gift-schema";
import type { MelodyId } from "./melodies";
import { OCCASIONS, type OccasionId } from "./occasions";
import { defaultReasonsTitle, type Relationship } from "./suggestions";

export interface DraftMemory {
  id: string;
  emoji: string;
  title: string;
  text: string;
}

export interface DraftCoupon {
  id: string;
  emoji: string;
  title: string;
  note: string;
}

/** What the builder edits. Plain strings everywhere; converted by toContent() on save. */
export interface BuilderDraft {
  occasion: OccasionId;
  relationship: Relationship;
  to: string;
  from: string;
  headline: string;
  intro: string;
  memories: DraftMemory[];
  reasonsTitle: string;
  reasons: string[];
  coupons: DraftCoupon[];
  letter: string;
  signoff: string;
  songUrl: string;
  /** value of a datetime-local input, e.g. 2026-12-24T18:00 */
  revealAt: string;
  melody: MelodyId | "none";
}

export function newItemId(): string {
  return Math.random().toString(36).slice(2, 8).padEnd(6, "x");
}

export function emptyDraft(occasion: OccasionId = "christmas"): BuilderDraft {
  return {
    occasion,
    relationship: "partner",
    to: "",
    from: "",
    headline: "",
    intro: "",
    memories: [],
    reasonsTitle: "",
    reasons: [],
    coupons: [],
    letter: "",
    signoff: "",
    songUrl: "",
    revealAt: "",
    melody: OCCASIONS[occasion].melody,
  };
}

export function localInputToIso(v: string): string | null {
  if (!v) return null;
  const t = new Date(v);
  return Number.isNaN(t.getTime()) ? null : t.toISOString();
}

export function isoToLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** The body the API expects (it validates and trims again). */
export function toContent(d: BuilderDraft) {
  return {
    occasion: d.occasion,
    to: d.to,
    from: d.from,
    headline: d.headline,
    intro: d.intro,
    memories: d.memories,
    reasonsTitle: d.reasonsTitle.trim() || defaultReasonsTitle(d.occasion, d.relationship),
    reasons: d.reasons.filter((r) => r.trim()),
    coupons: d.coupons.filter((c) => c.title.trim()),
    letter: d.letter,
    signoff: d.signoff,
    song: d.songUrl.trim() ? { url: d.songUrl.trim() } : null,
    revealAt: localInputToIso(d.revealAt),
    melody: d.melody,
  };
}

/** Human-readable list of the Premium features this draft uses; empty when it fits the free plan. */
export function premiumUsage(d: BuilderDraft, photoCount: number): string[] {
  const used: string[] = [];
  const free = LIMITS.free;
  if (photoCount > 0) used.push(photoCount === 1 ? "1 photo" : `${photoCount} photos`);
  if (d.revealAt) used.push("a countdown");
  if (d.memories.length > free.memories) used.push(`${d.memories.length} memories`);
  const reasons = d.reasons.filter((r) => r.trim()).length;
  if (reasons > free.reasons) used.push(`${reasons} reasons`);
  const coupons = d.coupons.filter((c) => c.title.trim()).length;
  if (coupons > free.coupons) used.push(`${coupons} coupons`);
  return used;
}

export function fromOwnerGift(g: OwnerGift): BuilderDraft {
  return {
    occasion: g.occasion,
    relationship: "partner",
    to: g.to,
    from: g.from,
    headline: g.headline,
    intro: g.intro,
    memories: g.memories.map((m) => ({ ...m })),
    reasonsTitle: g.reasonsTitle,
    reasons: [...g.reasons],
    coupons: g.coupons.map((c) => ({ ...c })),
    letter: g.letter,
    signoff: g.signoff,
    songUrl: g.song?.url ?? "",
    revealAt: isoToLocalInput(g.revealAt),
    melody: g.melody,
  };
}

/** A PublicGift for the live preview: everything shown, local photos by object URL. */
export function draftToPreview(d: BuilderDraft, photos: Record<string, string>): PublicGift {
  const now = new Date().toISOString();
  const content = toContent(d);
  const stored: StoredGift = {
    ...content,
    to: d.to.trim() || "you",
    from: d.from.trim() || "Me",
    memories: d.memories,
    reasons: content.reasons,
    coupons: content.coupons,
    song: (() => {
      try {
        return content.song && new URL(content.song.url).protocol === "https:" ? content.song : null;
      } catch {
        return null;
      }
    })(),
    revealAt: null,
    id: "preview",
    premium: true,
    createdAt: now,
    updatedAt: now,
    openedAt: null,
    paidAt: null,
    stripeSessionId: null,
    photoSlots: {},
    editTokenHash: "",
    reports: 0,
  };
  const view = publicView(stored);
  view.branding = false;
  view.memories = view.memories.map((m) => (photos[m.id] ? { ...m, photoUrl: photos[m.id] } : m));
  if (photos.cover) view.coverPhotoUrl = photos.cover;
  return view;
}
