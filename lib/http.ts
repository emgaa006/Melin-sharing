import { timingSafeEqual } from "node:crypto";
import { BadRequestError, ForbiddenError, NotFoundError, PaymentRequiredError, TooLargeError } from "./gifts-repo";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function errorJson(status: number, error: string, message: string): Response {
  return json({ error, message }, status);
}

export function handleError(e: unknown): Response {
  if (e instanceof NotFoundError) return errorJson(404, "not_found", e.message);
  if (e instanceof ForbiddenError) return errorJson(403, "forbidden", e.message);
  if (e instanceof PaymentRequiredError) return errorJson(402, "payment_required", e.message);
  if (e instanceof BadRequestError) return errorJson(400, "bad_request", e.message);
  if (e instanceof TooLargeError) return errorJson(413, "too_large", e.message);
  console.error(e);
  return errorJson(500, "server_error", "Something went wrong. Please try again.");
}

export const tooMany = () => errorJson(429, "rate_limited", "Too many requests. Please wait a moment and try again.");

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  return (xff?.split(",")[0] || req.headers.get("x-real-ip") || "unknown").trim();
}

export function editToken(req: Request): string | null {
  return req.headers.get("x-edit-token");
}

export function isAdmin(req: Request): boolean {
  const expected = process.env.ADMIN_TOKEN;
  const given = req.headers.get("x-admin-token");
  if (!expected || expected.length < 16 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function readJson(req: Request, maxChars = 64_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxChars) throw new TooLargeError("That's too much text for one gift");
  try {
    return JSON.parse(text);
  } catch {
    throw new BadRequestError("Invalid JSON");
  }
}
