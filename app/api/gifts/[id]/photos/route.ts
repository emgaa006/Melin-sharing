import { photoUrl } from "@/lib/gating";
import { MAX_PHOTO_BYTES, TooLargeError, addPhoto, removePhoto } from "@/lib/gifts-repo";
import { editToken, errorJson, handleError, json } from "@/lib/http";
import { getStore } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const slot = new URL(req.url).searchParams.get("slot") ?? "";
  try {
    const declared = Number(req.headers.get("content-length") ?? "0");
    if (declared > MAX_PHOTO_BYTES) throw new TooLargeError();
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (!bytes.byteLength) return errorJson(400, "bad_request", "No photo was sent");
    const contentType = (req.headers.get("content-type") ?? "").split(";")[0].trim();
    const key = await addPhoto(getStore(), id, editToken(req), slot, bytes, contentType);
    return json({ slot, key, url: photoUrl(id, key) }, 201);
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  const { id } = await params;
  const slot = new URL(req.url).searchParams.get("slot") ?? "";
  try {
    await removePhoto(getStore(), id, editToken(req), slot);
    return new Response(null, { status: 204 });
  } catch (e) {
    return handleError(e);
  }
}
