// The maker's own gifts, remembered in this browser (the edit token never leaves the device
// except in the x-edit-token header to our own API).

const KEY = "tinybow:gifts";

export interface LocalGift {
  id: string;
  token: string;
  to: string;
  occasion: string;
  createdAt: string;
}

function read(): LocalGift[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function write(list: LocalGift[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* storage full or blocked: the private link still works */
  }
}

export function listGifts(): LocalGift[] {
  return read();
}

export function isMyGift(id: string): boolean {
  return read().some((g) => g.id === id);
}

export function getToken(id: string): string | null {
  return read().find((g) => g.id === id)?.token ?? null;
}

export function rememberGift(g: Omit<LocalGift, "createdAt"> & { createdAt?: string }) {
  const list = read().filter((x) => x.id !== g.id);
  list.unshift({ ...g, createdAt: g.createdAt ?? new Date().toISOString() });
  write(list);
}

export function forgetGift(id: string) {
  write(read().filter((g) => g.id !== id));
}
