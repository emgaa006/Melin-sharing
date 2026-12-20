import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GET } from "@/app/api/health/route";

const env = { ...process.env };
beforeEach(() => {
  process.env.HEALTH_KEY = "k".repeat(24);
});
afterEach(() => {
  process.env = { ...env };
});

describe("GET /api/health", () => {
  it("hides itself without the right key", async () => {
    expect((await GET(new Request("http://x/api/health"))).status).toBe(404);
    expect((await GET(new Request("http://x/api/health?key=wrong"))).status).toBe(404);
  });

  it("writes, reads and deletes a test file with the right key", async () => {
    const res = await GET(new Request(`http://x/api/health?key=${"k".repeat(24)}`));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.write).toBe(true);
    expect(body.deleted).toBe(true);
    expect(body.ok).toBe(true);
  });

  it("stays hidden when no key is configured", async () => {
    delete process.env.HEALTH_KEY;
    expect((await GET(new Request("http://x/api/health?key="))).status).toBe(404);
  });
});
