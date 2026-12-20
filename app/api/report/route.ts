import { reportGift } from "@/lib/gifts-repo";
import { clientIp, errorJson, handleError, readJson, tooMany } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { getStore } from "@/lib/storage";

export async function POST(req: Request) {
  if (!rateLimit(`report:${clientIp(req)}`, 10, 60 * 60 * 1000)) return tooMany();
  try {
    const body = (await readJson(req, 4000)) as { id?: unknown; reason?: unknown } | null;
    if (typeof body?.id !== "string") return errorJson(400, "bad_request", "Missing gift id");
    const reason = typeof body.reason === "string" ? body.reason : "";
    await reportGift(getStore(), body.id, reason);
    return new Response(null, { status: 204 });
  } catch (e) {
    return handleError(e);
  }
}
