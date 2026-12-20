"use client";

import Link from "next/link";
import { useState } from "react";
import type { PublicGift } from "@/lib/gating";
import { shareText } from "@/lib/client/share";
import { OCCASIONS } from "@/lib/occasions";
import { buttonStyles } from "../theme";

interface Props {
  gift: PublicGift;
  onReplay: () => void;
  preview?: boolean;
}

export function FinaleCard({ gift, onReplay, preview }: Props) {
  const occasion = OCCASIONS[gift.occasion];
  const p = occasion.palette;
  const btn = buttonStyles(p);
  const [reported, setReported] = useState(false);

  async function report() {
    if (!window.confirm("Report this gift as abusive or spam? The site owner will review it.")) return;
    setReported(true);
    await fetch("/api/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: gift.id, reason: "reported from gift page" }),
    }).catch(() => {});
  }

  return (
    <div className="flex flex-col items-center text-center" data-no-tap>
      <p className="font-display text-[clamp(2.6rem,11vw,3.8rem)] font-semibold leading-[1.02] text-balance">
        {occasion.finale}
      </p>
      <p className="mt-4 font-pen text-[34px] leading-[1.05]" style={{ color: p.accent }}>
        {gift.signoff}
        <br />
        {gift.from}
      </p>

      <div className="mt-10 flex w-full max-w-xs flex-col gap-3">
        <button
          type="button"
          onClick={() => shareText(`Thank you for my gift, ${gift.from}! I loved it.`)}
          className="rounded-full px-6 py-3.5 text-[17px] font-bold shadow-lg"
          style={btn.primary}
        >
          Say thank you
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="rounded-full border-2 px-6 py-3 text-[16px] font-semibold"
          style={btn.secondary}
        >
          Watch it again
        </button>
      </div>

      {!preview && (
        <Link
          href={`/create?occasion=${gift.occasion}&ref=gift`}
          className="mt-10 block w-full max-w-xs rounded-2xl px-5 py-4 text-left shadow-md"
          style={{ background: p.paper, color: p.paperInk }}
        >
          <span className="block font-display text-[19px] font-semibold">Make one for someone</span>
          <span className="mt-0.5 block text-[14px] opacity-75">Free, and it takes about three minutes.</span>
        </Link>
      )}

      {gift.branding && (
        <p className="mt-6 text-[13px]" style={{ color: p.muted }}>
          Made with <Link href="/" className="font-semibold underline underline-offset-2">Tinybow</Link>
        </p>
      )}
      {!preview && gift.id !== "demo" && (
        <button
          type="button"
          onClick={report}
          disabled={reported}
          className="mt-4 text-[12px] underline underline-offset-2 opacity-60"
          style={{ color: p.muted }}
        >
          {reported ? "Thanks, we'll take a look" : "Report this gift"}
        </button>
      )}
    </div>
  );
}
