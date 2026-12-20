import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { del, get, put } from "@vercel/blob";

export interface StoredBytes {
  data: Uint8Array;
  contentType: string;
}

export interface Store {
  getJSON<T>(key: string): Promise<T | null>;
  putJSON(key: string, value: unknown): Promise<void>;
  getBytes(key: string): Promise<StoredBytes | null>;
  putBytes(key: string, data: Uint8Array, contentType: string): Promise<void>;
  del(keys: string[]): Promise<void>;
}

const SAFE_KEY = /^[a-z0-9][a-z0-9/_.-]*$/;

function assertKey(key: string) {
  if (!SAFE_KEY.test(key) || key.includes("..")) throw new Error(`Unsafe storage key: ${key}`);
}

/** Files on disk. Used in local development and tests. */
export function createFsStore(dir: string): Store {
  const root = resolve(dir);
  const pathFor = (key: string) => {
    assertKey(key);
    const p = resolve(join(root, key));
    if (!p.startsWith(root + sep)) throw new Error(`Unsafe storage key: ${key}`);
    return p;
  };
  const readOrNull = async (p: string) => {
    try {
      return await readFile(p);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  };
  return {
    async getJSON<T>(key: string) {
      const buf = await readOrNull(pathFor(key));
      return buf ? (JSON.parse(buf.toString("utf8")) as T) : null;
    },
    async putJSON(key, value) {
      const p = pathFor(key);
      await mkdir(dirname(p), { recursive: true });
      await writeFile(p, JSON.stringify(value));
    },
    async getBytes(key) {
      const p = pathFor(key);
      const [buf, meta] = await Promise.all([readOrNull(p), readOrNull(`${p}.type`)]);
      if (!buf) return null;
      return { data: new Uint8Array(buf), contentType: meta?.toString("utf8") || "application/octet-stream" };
    },
    async putBytes(key, data, contentType) {
      const p = pathFor(key);
      await mkdir(dirname(p), { recursive: true });
      await Promise.all([writeFile(p, data), writeFile(`${p}.type`, contentType)]);
    },
    async del(keys) {
      await Promise.all(
        keys.flatMap((k) => {
          const p = pathFor(k);
          return [rm(p, { force: true }), rm(`${p}.type`, { force: true })];
        }),
      );
    },
  };
}

/** Private Vercel Blob store. Auth comes from BLOB_READ_WRITE_TOKEN or Vercel OIDC + BLOB_STORE_ID. */
export function createBlobStore(): Store {
  const access = "private" as const;
  async function fetchBlob(key: string, useCache: boolean) {
    assertKey(key);
    try {
      const r = await get(key, { access, useCache });
      if (!r || r.statusCode !== 200) return null;
      return r;
    } catch (e) {
      if (e instanceof Error && e.name === "BlobNotFoundError") return null;
      throw e;
    }
  }
  return {
    async getJSON<T>(key: string) {
      const r = await fetchBlob(key, false);
      if (!r) return null;
      return JSON.parse(await new Response(r.stream).text()) as T;
    },
    async putJSON(key, value) {
      assertKey(key);
      await put(key, JSON.stringify(value), {
        access,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        cacheControlMaxAge: 60,
      });
    },
    async getBytes(key) {
      const r = await fetchBlob(key, true);
      if (!r) return null;
      return { data: new Uint8Array(await new Response(r.stream).arrayBuffer()), contentType: r.blob.contentType };
    },
    async putBytes(key, data, contentType) {
      assertKey(key);
      await put(key, Buffer.from(data), {
        access,
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType,
        cacheControlMaxAge: 31536000,
      });
    },
    async del(keys) {
      if (!keys.length) return;
      keys.forEach(assertKey);
      await del(keys);
    },
  };
}

let cached: Store | null = null;

export function getStore(): Store {
  if (cached) return cached;
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    cached = createBlobStore();
  } else if (process.env.VERCEL) {
    throw new Error("No Blob store is connected to this Vercel project (BLOB_READ_WRITE_TOKEN / BLOB_STORE_ID missing).");
  } else {
    cached = createFsStore(join(process.cwd(), ".data"));
  }
  return cached;
}
