import { cache } from "react";
import { DEMO_GIFT } from "./demo-gift";
import type { StoredGift } from "./gift-schema";
import { getGift } from "./gifts-repo";
import { getStore } from "./storage";

/** One storage read per request, shared by metadata, viewport and the page. */
export const loadGift = cache(async (id: string): Promise<StoredGift | null> => {
  if (id === "demo") return DEMO_GIFT;
  return getGift(getStore(), id);
});
