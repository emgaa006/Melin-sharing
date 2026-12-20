import { getPhoto } from "@/lib/gifts-repo";
import { handleError } from "@/lib/http";
import { getStore } from "@/lib/storage";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await params;
  try {
    const photo = await getPhoto(getStore(), id, decodeURIComponent(key));
    if (!photo) return new Response("Not found", { status: 404 });
    return new Response(Buffer.from(photo.data), {
      headers: {
        "content-type": photo.contentType,
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (e) {
    return handleError(e);
  }
}
