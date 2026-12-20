import { ownerView } from "@/lib/gating";
import { parseGiftContent } from "@/lib/gift-schema";
import { ForbiddenError, NotFoundError, adminDeleteGift, deleteGift, getGift, updateGift } from "@/lib/gifts-repo";
import { editToken, errorJson, handleError, isAdmin, json, readJson } from "@/lib/http";
import { getStore } from "@/lib/storage";
import { tokenMatches } from "@/lib/tokens";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    const g = await getGift(getStore(), id);
    if (!g) throw new NotFoundError();
    if (!tokenMatches(editToken(req), g.editTokenHash)) throw new ForbiddenError();
    return json({ gift: ownerView(g) });
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    const body = (await readJson(req)) as { content?: unknown } | null;
    const parsed = parseGiftContent(body?.content);
    if (!parsed.ok) return errorJson(400, "invalid_gift", parsed.error);
    const g = await updateGift(getStore(), id, editToken(req), parsed.data);
    return json({ gift: ownerView(g) });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    if (isAdmin(req)) await adminDeleteGift(getStore(), id);
    else await deleteGift(getStore(), id, editToken(req));
    return new Response(null, { status: 204 });
  } catch (e) {
    return handleError(e);
  }
}
