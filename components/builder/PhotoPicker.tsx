"use client";

import { useRef } from "react";
import { PremiumPill } from "./ui";

interface Props {
  url?: string;
  label: string;
  onPick: (file: File) => void;
  onRemove: () => void;
  busy?: boolean;
}

export function PhotoPicker({ url, label, onPick, onRemove, busy }: Props) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-3">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label={label}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = "";
        }}
      />
      {url ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" className="h-14 w-14 rounded-lg border-2 border-white object-cover shadow" />
          <button type="button" onClick={() => input.current?.click()} className="text-[14px] font-semibold text-spruce underline">
            Change
          </button>
          <button type="button" onClick={onRemove} className="text-[14px] text-ink/60 underline">
            Remove
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-kraft-deep/60 px-3 py-2 text-[14px] font-semibold text-ink/75 hover:border-spruce disabled:opacity-50"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
            <path d="M3 6h3l1.5-2h5L14 6h3v10H3z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="10" cy="11" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          {busy ? "Adding…" : "Add a photo"}
          <PremiumPill />
        </button>
      )}
    </div>
  );
}
