// Photos chosen before Premium is unlocked wait here (IndexedDB) so a trip through
// Stripe Checkout doesn't lose them. Keyed by owner ("draft" or a gift id) and slot.

const DB = "tinybow";
const STORE = "photos";

interface Row {
  key: string;
  owner: string;
  slot: string;
  blob: Blob;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "key" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = run(t.objectStore(STORE));
    t.oncomplete = () => {
      db.close();
      resolve(req ? (req.result as T) : undefined);
    };
    t.onerror = () => reject(t.error);
  });
}

export async function putPending(owner: string, slot: string, blob: Blob): Promise<void> {
  await tx("readwrite", (s) => s.put({ key: `${owner}:${slot}`, owner, slot, blob } satisfies Row));
}

export async function listPending(owner: string): Promise<{ slot: string; blob: Blob }[]> {
  try {
    const rows = (await tx<Row[]>("readonly", (s) => s.getAll())) ?? [];
    return rows.filter((r) => r.owner === owner).map((r) => ({ slot: r.slot, blob: r.blob }));
  } catch {
    return [];
  }
}

export async function removePending(owner: string, slot: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(`${owner}:${slot}`)).catch(() => {});
}

export async function clearPending(owner: string): Promise<void> {
  const rows = await listPending(owner);
  for (const r of rows) await removePending(owner, r.slot);
}

export async function movePending(from: string, to: string): Promise<void> {
  const rows = await listPending(from);
  for (const r of rows) {
    await putPending(to, r.slot, r.blob);
    await removePending(from, r.slot);
  }
}
