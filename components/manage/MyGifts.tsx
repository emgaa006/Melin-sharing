"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listGifts, type LocalGift } from "@/lib/client/local-gifts";
import { OCCASIONS, isOccasionId } from "@/lib/occasions";

export function MyGifts() {
  const [gifts, setGifts] = useState<LocalGift[] | null>(null);
  useEffect(() => setGifts(listGifts()), []);
  if (gifts === null) return null;
  if (!gifts.length) {
    return (
      <div className="mt-10 rounded-3xl border-2 border-dashed border-kraft p-8 text-center">
        <p className="text-[16px] text-ink/70">Nothing here yet.</p>
        <Link href="/create" className="mt-5 inline-block rounded-full bg-bow px-6 py-3.5 font-bold text-white">
          Make a gift
        </Link>
      </div>
    );
  }
  return (
    <ul className="mt-8 space-y-3">
      {gifts.map((g) => (
        <li key={g.id}>
          <Link href={`/manage/${g.id}`} className="flex items-center gap-4 rounded-2xl border-2 border-kraft/60 bg-white/75 px-5 py-4 hover:border-spruce">
            <span className="text-3xl" aria-hidden="true">{isOccasionId(g.occasion) ? OCCASIONS[g.occasion].emoji : "🎁"}</span>
            <span className="flex-1">
              <span className="block font-display text-[19px] font-semibold">For {g.to}</span>
              <span className="block text-[13px] text-ink/60">Made {new Date(g.createdAt).toLocaleDateString()}</span>
            </span>
            <span className="text-ink/40" aria-hidden="true">›</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
