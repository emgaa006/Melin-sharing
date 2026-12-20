"use client";

import { useState } from "react";
import { GiftExperience } from "@/components/experience/GiftExperience";
import type { PublicGift } from "@/lib/gating";

export function PhonePreview({ gift }: { gift: PublicGift }) {
  const [run, setRun] = useState(0);
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[680px] w-[336px] rounded-[48px] border-[10px] border-ink bg-ink shadow-[0_30px_60px_rgba(40,25,10,.35)]">
        <div className="absolute left-1/2 top-2 z-30 h-6 w-28 -translate-x-1/2 rounded-full bg-ink" />
        <div className="h-full w-full overflow-hidden rounded-[38px]">
          <GiftExperience key={run} gift={gift} preview embedded />
        </div>
      </div>
      <button type="button" onClick={() => setRun((r) => r + 1)} className="mt-4 text-[14px] font-semibold text-spruce underline underline-offset-4">
        Wrap it up again
      </button>
    </div>
  );
}
