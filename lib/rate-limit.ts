/**
 * Best-effort in-memory sliding-window limiter. Instances on Vercel Fluid compute share
 * memory across concurrent requests, so this stops simple floods; it is not a hard quota.
 */
export function createRateLimiter() {
  const hits = new Map<string, number[]>();
  let lastSweep = 0;

  return function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
    if (now - lastSweep > 60_000) {
      for (const [k, times] of hits) {
        if (!times.length || now - times[times.length - 1] > windowMs) hits.delete(k);
      }
      lastSweep = now;
    }
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(now);
    hits.set(key, recent);
    return true;
  };
}

export const rateLimit = createRateLimiter();
