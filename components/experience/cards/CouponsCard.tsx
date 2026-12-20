"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Coupon } from "@/lib/gift-schema";
import { shareText } from "@/lib/client/share";
import type { Palette } from "@/lib/occasions";
import { buttonStyles } from "../theme";

interface Props {
  giftId: string;
  coupons: Coupon[];
  from: string;
  palette: Palette;
}

type Redeemed = Record<string, string>;

function storageKey(giftId: string) {
  return `tinybow:redeemed:${giftId}`;
}

function loadRedeemed(giftId: string): Redeemed {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey(giftId)) || "{}");
  } catch {
    return {};
  }
}

export function CouponsCard({ giftId, coupons, from, palette }: Props) {
  const [redeemed, setRedeemed] = useState<Redeemed>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const btn = buttonStyles(palette);

  useEffect(() => {
    setRedeemed(loadRedeemed(giftId));
  }, [giftId]);

  function redeem(id: string) {
    const next = { ...redeemed, [id]: new Date().toISOString() };
    setRedeemed(next);
    setConfirming(null);
    try {
      window.localStorage.setItem(storageKey(giftId), JSON.stringify(next));
    } catch {
      /* private mode: the stamp still shows for now */
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <h2 className="text-center font-display text-[clamp(1.9rem,7vw,2.4rem)] font-semibold leading-tight">
        Your coupon book
      </h2>
      <p className="mt-2 text-center text-[15px]" style={{ color: palette.muted }}>
        Redeem one whenever you like. {from} has promised to say yes.
      </p>
      <ul className="mt-6 max-h-[58dvh] space-y-3.5 overflow-y-auto px-1 pb-2 pt-1 [overscroll-behavior:contain]" data-no-tap>
        {coupons.map((c) => {
          const when = redeemed[c.id];
          return (
            <li key={c.id}>
              <div
                className="ticket flex min-h-[104px] rounded-lg shadow-[0_8px_20px_rgba(0,0,0,.18)]"
                style={{ background: palette.paper, color: palette.paperInk, ["--stub" as string]: "96px" }}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-3 text-left">
                  <span className="text-[34px] leading-none" aria-hidden="true">
                    {c.emoji || "🎟️"}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-[19px] font-semibold leading-tight">{c.title}</span>
                    {c.note && <span className="mt-1 block text-[14px] leading-snug opacity-70">{c.note}</span>}
                  </span>
                </div>
                <div
                  className="relative flex w-24 shrink-0 flex-col items-center justify-center gap-1.5 border-l-2 border-dashed px-2"
                  style={{ borderColor: `${palette.paperInk}30` }}
                >
                  {when ? (
                    <motion.span
                      className="grid place-items-center rounded-md border-[3px] px-1.5 py-1 text-center font-display text-[13px] font-bold uppercase leading-tight"
                      style={{ color: "#c0262f", borderColor: "#c0262f", rotate: "-12deg" }}
                      initial={reduce ? false : { scale: 1.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    >
                      Redeemed
                      <span className="block text-[11px] font-semibold normal-case">
                        {new Date(when).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                    </motion.span>
                  ) : confirming === c.id ? (
                    <>
                      <span className="text-center text-[12px] font-semibold leading-tight">Use it now?</span>
                      <button
                        type="button"
                        onClick={() => redeem(c.id)}
                        className="w-full rounded-full px-2 py-1.5 text-[13px] font-bold"
                        style={btn.primary}
                      >
                        Yes
                      </button>
                      <button type="button" onClick={() => setConfirming(null)} className="text-[12px] underline opacity-70">
                        Not yet
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirming(c.id)}
                      className="rounded-full px-3.5 py-2 text-[14px] font-bold"
                      style={btn.primary}
                    >
                      Redeem
                    </button>
                  )}
                </div>
              </div>
              {when && (
                <button
                  type="button"
                  onClick={() => shareText(`I'm redeeming my coupon: ${c.title} ${c.emoji}`.trim())}
                  className="mt-1.5 w-full text-center text-[14px] font-semibold underline underline-offset-4"
                  style={{ color: palette.ink }}
                >
                  Tell {from}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
