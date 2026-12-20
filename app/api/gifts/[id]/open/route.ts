import { markOpened } from "@/lib/gifts-repo";
import { clientIp, handleError, tooMany } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { getStore } from "@/lib/storage";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!rateLimit(`open:${clientIp(req)}`, 60, 60 * 1000)) return tooMany();
  try {
    await markOpened(getStore(), id);
    return new Response(null, { status: 204 });
  } catch (e) {
    return handleError(e);
  }
}
