import { confirmCheckout, paymentsEnabled, stripeLike } from "@/lib/payments";
import { siteUrl } from "@/lib/site";
import { getStore } from "@/lib/storage";

export async function GET(req: Request) {
  const origin = siteUrl(req);
  const sessionId = new URL(req.url).searchParams.get("session_id") ?? "";
  if (!paymentsEnabled()) return Response.redirect(`${origin}/?payment=failed`, 303);
  try {
    const result = await confirmCheckout(stripeLike(), getStore(), sessionId);
    if (!result) return Response.redirect(`${origin}/?payment=failed`, 303);
    const flag = result.unlocked ? "paid=1" : "payment=pending";
    return Response.redirect(`${origin}/manage/${result.giftId}?${flag}`, 303);
  } catch (e) {
    console.error("checkout confirm failed", e);
    return Response.redirect(`${origin}/?payment=failed`, 303);
  }
}
