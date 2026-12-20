import { LIMITS, type GiftContent, type StoredGift } from "./gift-schema";
import type { Store, StoredBytes } from "./storage";
import { hashToken, isGiftId, newEditToken, newGiftId, newPhotoSuffix, tokenMatches } from "./tokens";

export class NotFoundError extends Error {
  constructor(message = "Gift not found") {
    super(message);
    this.name = "NotFoundError";
  }
}
export class ForbiddenError extends Error {
  constructor(message = "This link can't edit the gift") {
    super(message);
    this.name = "ForbiddenError";
  }
}
export class PaymentRequiredError extends Error {
  constructor(message = "This needs Premium") {
    super(message);
    this.name = "PaymentRequiredError";
  }
}
export class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BadRequestError";
  }
}
export class TooLargeError extends Error {
  constructor(message = "That photo is too large") {
    super(message);
    this.name = "TooLargeError";
  }
}

export const MAX_PHOTO_BYTES = 1_500_000;
const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const PHOTO_KEY = /^[a-z0-9]{4,12}-[a-z0-9]{8}\.(jpg|png|webp)$/;
const EXT_TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

const giftKey = (id: string) => `gifts/${id}.json`;
const photoPath = (id: string, key: string) => `photos/${id}/${key}`;
const now = () => new Date().toISOString();

export async function getGift(store: Store, id: string): Promise<StoredGift | null> {
  if (!isGiftId(id)) return null;
  return store.getJSON<StoredGift>(giftKey(id));
}

async function requireGift(store: Store, id: string): Promise<StoredGift> {
  const g = await getGift(store, id);
  if (!g) throw new NotFoundError();
  return g;
}

async function requireOwned(store: Store, id: string, token: string | null): Promise<StoredGift> {
  const g = await requireGift(store, id);
  if (!tokenMatches(token, g.editTokenHash)) throw new ForbiddenError();
  return g;
}

export async function createGift(store: Store, content: GiftContent): Promise<{ gift: StoredGift; token: string }> {
  const token = newEditToken();
  const t = now();
  const gift: StoredGift = {
    ...content,
    id: newGiftId(),
    premium: false,
    createdAt: t,
    updatedAt: t,
    openedAt: null,
    paidAt: null,
    stripeSessionId: null,
    photoSlots: {},
    editTokenHash: hashToken(token),
    reports: 0,
  };
  await store.putJSON(giftKey(gift.id), gift);
  return { gift, token };
}

function validSlots(content: Pick<GiftContent, "memories">): Set<string> {
  return new Set(["cover", ...content.memories.map((m) => m.id)]);
}

export async function updateGift(
  store: Store,
  id: string,
  token: string | null,
  content: GiftContent,
): Promise<StoredGift> {
  const g = await requireOwned(store, id, token);
  const slots = validSlots(content);
  const photoSlots: Record<string, string> = {};
  const orphaned: string[] = [];
  for (const [slot, key] of Object.entries(g.photoSlots)) {
    if (slots.has(slot)) photoSlots[slot] = key;
    else orphaned.push(photoPath(id, key));
  }
  const updated: StoredGift = { ...g, ...content, photoSlots, updatedAt: now() };
  await store.putJSON(giftKey(id), updated);
  if (orphaned.length) await store.del(orphaned).catch(() => {});
  return updated;
}

async function removeEverything(store: Store, g: StoredGift) {
  const photos = Object.values(g.photoSlots).map((k) => photoPath(g.id, k));
  await store.del([giftKey(g.id), ...photos]);
}

export async function deleteGift(store: Store, id: string, token: string | null): Promise<void> {
  const g = await requireOwned(store, id, token);
  await removeEverything(store, g);
}

export async function adminDeleteGift(store: Store, id: string): Promise<void> {
  const g = await requireGift(store, id);
  await removeEverything(store, g);
}

export async function markOpened(store: Store, id: string): Promise<void> {
  const g = await getGift(store, id);
  if (!g || g.openedAt) return;
  await store.putJSON(giftKey(id), { ...g, openedAt: now() });
}

/** Idempotent: a gift that is already premium keeps its first payment details. */
export async function markPremium(store: Store, id: string, sessionId: string): Promise<StoredGift> {
  const g = await requireGift(store, id);
  if (g.premium) return g;
  const updated: StoredGift = { ...g, premium: true, paidAt: now(), stripeSessionId: sessionId };
  await store.putJSON(giftKey(id), updated);
  return updated;
}

export async function addPhoto(
  store: Store,
  id: string,
  token: string | null,
  slot: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<string> {
  const g = await requireOwned(store, id, token);
  if (!g.premium) throw new PaymentRequiredError("Photos are part of Premium");
  if (!validSlots(g).has(slot)) throw new BadRequestError("That photo spot doesn't exist");
  const ext = PHOTO_TYPES[contentType];
  if (!ext) throw new BadRequestError("Photos must be JPEG, PNG or WebP");
  if (bytes.byteLength > MAX_PHOTO_BYTES) throw new TooLargeError();
  const others = Object.keys(g.photoSlots).filter((s) => s !== slot).length;
  if (others + 1 > LIMITS.premium.photos) {
    throw new BadRequestError(`A gift can have up to ${LIMITS.premium.photos} photos`);
  }
  const key = `${slot}-${newPhotoSuffix()}.${ext}`;
  await store.putBytes(photoPath(id, key), bytes, contentType);
  const previous = g.photoSlots[slot];
  await store.putJSON(giftKey(id), { ...g, photoSlots: { ...g.photoSlots, [slot]: key }, updatedAt: now() });
  if (previous) await store.del([photoPath(id, previous)]).catch(() => {});
  return key;
}

export async function removePhoto(store: Store, id: string, token: string | null, slot: string): Promise<void> {
  const g = await requireOwned(store, id, token);
  const key = g.photoSlots[slot];
  if (!key) return;
  const photoSlots = { ...g.photoSlots };
  delete photoSlots[slot];
  await store.putJSON(giftKey(id), { ...g, photoSlots, updatedAt: now() });
  await store.del([photoPath(id, key)]).catch(() => {});
}

export async function getPhoto(store: Store, id: string, key: string): Promise<StoredBytes | null> {
  if (!PHOTO_KEY.test(key)) return null;
  const g = await getGift(store, id);
  if (!g || !g.premium || !Object.values(g.photoSlots).includes(key)) return null;
  const bytes = await store.getBytes(photoPath(id, key));
  if (!bytes) return null;
  const ext = key.split(".").pop() ?? "";
  return { data: bytes.data, contentType: EXT_TYPES[ext] ?? bytes.contentType };
}

export async function reportGift(store: Store, id: string, reason: string): Promise<void> {
  const g = await requireGift(store, id);
  await store.putJSON(giftKey(id), { ...g, reports: (g.reports ?? 0) + 1 });
  await store.putJSON(`reports/${id}/${Date.now()}.json`, { reason: reason.slice(0, 500), at: now() });
}
