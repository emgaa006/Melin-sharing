"use client";

import { useState } from "react";

interface Props {
  url: string;
  to: string;
}

export function ShareButtons({ url, to }: Props) {
  const [copied, setCopied] = useState(false);
  const text = `I made you something 🎁 Tap to unwrap it:`;
  const full = `${text} ${url}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.getElementById("gift-link") as HTMLInputElement | null;
      el?.select();
      document.execCommand?.("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: `A gift for ${to}`, text, url });
    } catch {
      /* cancelled */
    }
  }

  const btn = "inline-flex items-center justify-center gap-2 rounded-full border-2 border-kraft/80 bg-white px-4 py-2.5 text-[15px] font-semibold text-ink hover:border-spruce";

  return (
    <div>
      <div className="flex gap-2">
        <input
          id="gift-link"
          readOnly
          value={url}
          onFocus={(e) => e.currentTarget.select()}
          className="min-w-0 flex-1 rounded-xl border-2 border-kraft/70 bg-white px-3.5 py-3 text-[15px] text-ink"
          aria-label="Gift link"
        />
        <button type="button" onClick={copy} className="shrink-0 rounded-xl bg-spruce px-5 py-3 text-[15px] font-bold text-tag">
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className={btn} href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>
        <a className={btn} href={`sms:?&body=${encodeURIComponent(full)}`}>
          Messages
        </a>
        <a className={btn} href={`mailto:?subject=${encodeURIComponent(`A gift for ${to}`)}&body=${encodeURIComponent(full)}`}>
          Email
        </a>
        {typeof navigator !== "undefined" && "share" in navigator && (
          <button type="button" className={btn} onClick={nativeShare}>
            More…
          </button>
        )}
      </div>
    </div>
  );
}
