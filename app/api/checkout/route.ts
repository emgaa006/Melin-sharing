import { ForbiddenError, NotFoundError, getGift } from "@/lib/gifts-repo";
import { clientIp, editToken, errorJson, handleError, json, readJson, tooMany } from "@/lib/http";
import { createCheckout, paymentsEnabled, stripeLike } from "@/lib/payments";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/site";
import { getStore } from "@/lib/storage";
import { tokenMatches } from "@/lib/tokens";

export async function POST(req: Request) {
  if (!paymentsEnabled()) {
    return errorJson(503, "payments_disabled", "Premium opens very soon. Your gift already works for free.");
  }
  if (!rateLimit(`checkout:${clientIp(req)}`, 20, 60 * 60 * 1000)) return tooMany();
  try {
    const body = (await readJson(req, 2000)) as { id?: unknown } | null;
    const id = typeof body?.id === "string" ? body.id : "";
    const gift = await getGift(getStore(), id);
    if (!gift) throw new NotFoundError();
    if (!tokenMatches(editToken(req), gift.editTokenHash)) throw new ForbiddenError();
    const origin = siteUrl(req);
    if (gift.premium) return json({ url: `${origin}/manage/${id}?paid=1`, alreadyPremium: true });
    return json(await createCheckout(stripeLike(), { giftId: id, origin }));
  } catch (e) {
    return handleError(e);
  }
}
