import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  PaymentRequiredError,
  addPhoto,
  createGift,
  deleteGift,
  getGift,
  getPhoto,
  markOpened,
  markPremium,
  removePhoto,
  reportGift,
  updateGift,
} from "@/lib/gifts-repo";
import { createFsStore, type Store } from "@/lib/storage";
import { makeContent, memories } from "./helpers";

let dir: string;
let store: Store;
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "tinybow-"));
  store = createFsStore(dir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("gifts repository", () => {
  it("round-trips a created gift", async () => {
    const { gift, token } = await createGift(store, makeContent({ letter: "Hi" }));
    const loaded = await getGift(store, gift.id);
    expect(loaded?.letter).toBe("Hi");
    expect(loaded?.premium).toBe(false);
    expect(loaded?.editTokenHash).not.toBe(token);
  });

  it("returns null for an unknown or malformed id", async () => {
    expect(await getGift(store, "abcdefghjkmn")).toBe(null);
    expect(await getGift(store, "../../secret")).toBe(null);
  });

  it("refuses updates and deletes with the wrong token", async () => {
    const { gift } = await createGift(store, makeContent());
    await expect(updateGift(store, gift.id, "wrong", makeContent())).rejects.toBeInstanceOf(ForbiddenError);
    await expect(deleteGift(store, gift.id, "wrong")).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("throws NotFoundError when updating a gift that does not exist", async () => {
    await expect(updateGift(store, "abcdefghjkmn", "t", makeContent())).rejects.toBeInstanceOf(NotFoundError);
  });

  it("updates content with the right token and keeps server fields", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await markPremium(store, gift.id, "cs_1");
    const updated = await updateGift(store, gift.id, token, makeContent({ letter: "New" }));
    expect(updated.letter).toBe("New");
    expect(updated.premium).toBe(true);
    expect(updated.id).toBe(gift.id);
  });

  it("deletes a gift with the right token", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await deleteGift(store, gift.id, token);
    expect(await getGift(store, gift.id)).toBe(null);
  });

  it("keeps the first opened time", async () => {
    const { gift } = await createGift(store, makeContent());
    await markOpened(store, gift.id);
    const first = (await getGift(store, gift.id))?.openedAt;
    await new Promise((r) => setTimeout(r, 5));
    await markOpened(store, gift.id);
    expect((await getGift(store, gift.id))?.openedAt).toBe(first);
    expect(first).toBeTruthy();
  });

  it("marks premium once and keeps the first payment time", async () => {
    const { gift } = await createGift(store, makeContent());
    const a = await markPremium(store, gift.id, "cs_1");
    await new Promise((r) => setTimeout(r, 5));
    const b = await markPremium(store, gift.id, "cs_2");
    expect(a.premium).toBe(true);
    expect(b.paidAt).toBe(a.paidAt);
    expect(b.stripeSessionId).toBe("cs_1");
  });

  it("refuses photos on a free gift", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await expect(addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg")).rejects.toBeInstanceOf(
      PaymentRequiredError,
    );
  });

  it("accepts photos for the cover and existing memories only", async () => {
    const { gift, token } = await createGift(store, makeContent({ memories: memories(2) }));
    await markPremium(store, gift.id, "cs_1");
    const key = await addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg");
    expect(key).toMatch(/^cover-[a-z0-9]{8}\.jpg$/);
    await addPhoto(store, gift.id, token, "mem1x", jpg, "image/jpeg");
    await expect(addPhoto(store, gift.id, token, "nope99", jpg, "image/jpeg")).rejects.toBeInstanceOf(
      BadRequestError,
    );
    const photo = await getPhoto(store, gift.id, key);
    expect(photo?.contentType).toBe("image/jpeg");
    expect(Array.from(photo!.data)).toEqual(Array.from(jpg));
  });

  it("rejects an 11th photo", async () => {
    const { gift, token } = await createGift(store, makeContent({ memories: memories(12) }));
    await markPremium(store, gift.id, "cs_1");
    await addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg");
    for (let i = 0; i < 9; i++) await addPhoto(store, gift.id, token, `mem${i}x`, jpg, "image/jpeg");
    await expect(addPhoto(store, gift.id, token, "mem9x", jpg, "image/jpeg")).rejects.toBeInstanceOf(
      BadRequestError,
    );
  });

  it("replaces a photo in the same slot without counting it twice", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await markPremium(store, gift.id, "cs_1");
    const first = await addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg");
    const second = await addPhoto(store, gift.id, token, "cover", jpg, "image/png");
    expect(second).not.toBe(first);
    expect(await getPhoto(store, gift.id, first)).toBe(null);
    expect((await getGift(store, gift.id))?.photoSlots).toEqual({ cover: second });
  });

  it("rejects unsupported image types", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await markPremium(store, gift.id, "cs_1");
    await expect(addPhoto(store, gift.id, token, "cover", jpg, "image/gif")).rejects.toBeInstanceOf(
      BadRequestError,
    );
  });

  it("removes a photo", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await markPremium(store, gift.id, "cs_1");
    const key = await addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg");
    await removePhoto(store, gift.id, token, "cover");
    expect(await getPhoto(store, gift.id, key)).toBe(null);
  });

  it("drops photos of memories that were removed in an update", async () => {
    const { gift, token } = await createGift(store, makeContent({ memories: memories(2) }));
    await markPremium(store, gift.id, "cs_1");
    await addPhoto(store, gift.id, token, "mem1x", jpg, "image/jpeg");
    const updated = await updateGift(store, gift.id, token, makeContent({ memories: memories(1) }));
    expect(updated.photoSlots).toEqual({});
  });

  it("serves photos only for premium gifts", async () => {
    const { gift, token } = await createGift(store, makeContent());
    await markPremium(store, gift.id, "cs_1");
    const key = await addPhoto(store, gift.id, token, "cover", jpg, "image/jpeg");
    expect(await getPhoto(store, gift.id, "../../etc")).toBe(null);
    expect(await getPhoto(store, gift.id, key)).not.toBe(null);
  });

  it("counts reports", async () => {
    const { gift } = await createGift(store, makeContent());
    await reportGift(store, gift.id, "spam");
    await reportGift(store, gift.id, "spam");
    expect((await getGift(store, gift.id))?.reports).toBe(2);
  });
});
