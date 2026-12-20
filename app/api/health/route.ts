import { timingSafeEqual } from "node:crypto";
import { nanoid } from "nanoid";
import { json } from "@/lib/http";
import { paymentsHealth, type PaymentsHealth } from "@/lib/payments";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

function keyMatches(given: string | null): boolean {
  const expected = process.env.HEALTH_KEY;
  if (!expected || expected.length < 16 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Self-test for the owner: creates, overwrites, reads and deletes one small file
 * in storage, and checks that Stripe accepts a Premium checkout. Hidden (404)
 * unless ?key= matches the HEALTH_KEY env var.
 */
export async function GET(req: Request) {
  if (!keyMatches(new URL(req.url).searchParams.get("key"))) {
    return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  }
  const started = Date.now();
  const key = `health/${nanoid(10).toLowerCase().replace(/[^a-z0-9]/g, "x")}.json`;
  const result = {
    ok: false,
    store: process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID ? "blob" : "fs",
    origin: new URL(req.url).origin,
    write: false,
    overwrite: false,
    read: false,
    deleted: false,
    ms: 0,
    error: null as string | null,
    payments: null as PaymentsHealth | null,
  };
  const store = getStore();
  try {
    await store.putJSON(key, { n: 1 });
    result.write = true;
    await store.putJSON(key, { n: 2 });
    result.overwrite = true;
    result.read = (await store.getJSON<{ n: number }>(key))?.n === 2;
  } catch (e) {
    result.error = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  } finally {
    try {
      await store.del([key]);
      result.deleted = (await store.getJSON(key)) === null;
    } catch (e) {
      result.error ??= e instanceof Error ? `${e.name}: ${e.message}` : String(e);
    }
  }
  result.ok = result.write && result.overwrite && result.read && result.deleted;
  result.payments = await paymentsHealth(null, result.origin);
  result.ms = Date.now() - started;
  if (!result.ok) console.error("health check failed", result);
  return json(result, result.ok ? 200 : 500);
}
