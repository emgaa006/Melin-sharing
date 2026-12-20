import { createHash, timingSafeEqual } from "node:crypto";
import { customAlphabet, nanoid } from "nanoid";

const ID_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const GIFT_ID = /^[2-9a-hjkmnp-z]{12}$/;

export const newGiftId = customAlphabet(ID_ALPHABET, 12);
export const newPhotoSuffix = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 8);

export function newEditToken(): string {
  return nanoid(32);
}

export function isGiftId(id: unknown): id is string {
  return typeof id === "string" && GIFT_ID.test(id);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Constant-time comparison of a presented token against a stored hash. */
export function tokenMatches(token: string | null | undefined, hash: string): boolean {
  if (!token || !hash || !/^[0-9a-f]{64}$/.test(hash)) return false;
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
