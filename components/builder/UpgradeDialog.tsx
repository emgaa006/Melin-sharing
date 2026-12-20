"use client";

import { useEffect, useRef } from "react";

interface Props {
  open: boolean;
  usage: string[];
  priceLabel: string;
  busy: boolean;
  notice: string | null;
  onUnlock: () => void;
  onSkip: () => void;
}

export function UpgradeDialog({ open, usage, priceLabel, busy, notice, onUnlock, onSkip }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onSkip();
      }}
      className="m-auto w-[min(92vw,28rem)] rounded-3xl bg-tag p-0 text-ink shadow-2xl backdrop:bg-ink/60"
    >
      <div className="grain rounded-3xl p-7">
        <h2 className="font-display text-[28px] font-semibold leading-tight">Your gift is saved</h2>
        <p className="mt-3 text-[16px] leading-relaxed text-ink/75">
          It uses Premium for {usage.join(", ")}. Unlock it to keep those, and the free parts stay exactly as they are.
        </p>
        <ul className="mt-5 space-y-2 text-[15px]">
          {[
            "Up to 10 photos",
            "A countdown until the moment you choose",
            "Up to 12 memories, lines and coupons",
            "See when they open it",
            "No Tinybow branding",
          ].map((f) => (
            <li key={f} className="flex gap-2.5">
              <span className="text-spruce" aria-hidden="true">✓</span>
              {f}
            </li>
          ))}
        </ul>
        {notice ? (
          <p className="mt-6 rounded-2xl bg-gold/20 px-4 py-3 text-[15px] font-medium" role="status">
            {notice}
          </p>
        ) : (
          <button
            type="button"
            onClick={onUnlock}
            disabled={busy}
            className="mt-7 w-full rounded-full bg-bow px-6 py-4 text-[17px] font-bold text-white shadow-lg hover:bg-bow-deep disabled:opacity-60"
          >
            {busy ? "Opening checkout…" : `Unlock for ${priceLabel}`}
          </button>
        )}
        <button
          type="button"
          onClick={onSkip}
          className="mt-3 w-full rounded-full px-6 py-3 text-[15px] font-semibold text-ink/70 underline underline-offset-4"
        >
          {notice ? "Continue" : "Continue with the free version"}
        </button>
        {!notice && (
          <p className="mt-3 text-center text-[13px] text-ink/55">
            One payment for this gift. Not happy? Full refund within 14 days.
          </p>
        )}
      </div>
    </dialog>
  );
}
