import { parseGiftContent } from "@/lib/gift-schema";
import { createGift } from "@/lib/gifts-repo";
import { clientIp, errorJson, handleError, json, readJson, tooMany } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { getStore } from "@/lib/storage";

export async function POST(req: Request) {
  if (!rateLimit(`create:${clientIp(req)}`, 30, 60 * 60 * 1000)) return tooMany();
  try {
    const body = (await readJson(req)) as { content?: unknown } | null;
    const parsed = parseGiftContent(body?.content);
    if (!parsed.ok) return errorJson(400, "invalid_gift", parsed.error);
    const { gift, token } = await createGift(getStore(), parsed.data);
    return json({ id: gift.id, token }, 201);
  } catch (e) {
    return handleError(e);
  }
}
