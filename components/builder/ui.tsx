"use client";

import type { ReactNode } from "react";

export function Section({ title, hint, children, id }: { title: string; hint?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-kraft/60 py-9 first:border-t-0 first:pt-2">
      <h2 className="font-display text-[26px] font-semibold leading-tight text-ink">{title}</h2>
      {hint && <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

const inputBase =
  "w-full rounded-xl border-2 border-kraft/70 bg-white px-3.5 py-3 text-[16px] text-ink placeholder:text-ink/35 focus:border-spruce focus:outline-none";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputBase} resize-y leading-relaxed ${props.className ?? ""}`} />;
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-semibold text-ink/80">
      {children}
    </label>
  );
}

export function Chip({
  selected,
  onClick,
  children,
  title,
}: {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      title={title}
      className={`rounded-full border-2 px-3.5 py-2 text-[15px] font-medium transition-colors ${
        selected ? "border-spruce bg-spruce text-tag" : "border-kraft/70 bg-white text-ink hover:border-kraft-deep"
      }`}
    >
      {children}
    </button>
  );
}

export function SuggestionChip({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border border-dashed border-kraft-deep/70 bg-tag px-3 py-1.5 text-[14px] text-ink/80 hover:border-spruce hover:text-ink"
    >
      + {children}
    </button>
  );
}

export function PremiumPill({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-gold/25 px-2 py-0.5 text-[12px] font-bold text-[#7a5a0c] ${className}`}>
      <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
        <path d="M6 1l1.5 3.2 3.5.4-2.6 2.4.7 3.5L6 8.8 2.9 10.5l.7-3.5L1 4.6l3.5-.4z" fill="currentColor" />
      </svg>
      Premium
    </span>
  );
}

export function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink/45 hover:bg-kraft/30 hover:text-bow"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function AddButton({ onClick, children, disabled }: { onClick: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-spruce px-4 py-2 text-[15px] font-semibold text-spruce hover:bg-spruce hover:text-tag disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span aria-hidden="true" className="text-lg leading-none">+</span>
      {children}
    </button>
  );
}

export function EmojiPicker({ value, onChange, choices }: { value: string; onChange: (v: string) => void; choices: string[] }) {
  return (
    <details className="relative">
      <summary
        className="grid h-12 w-12 cursor-pointer list-none place-items-center rounded-xl border-2 border-kraft/70 bg-white text-2xl [&::-webkit-details-marker]:hidden"
        aria-label="Choose an emoji"
      >
        {value || "✨"}
      </summary>
      <div className="absolute left-0 top-14 z-30 grid w-64 grid-cols-6 gap-1 rounded-2xl border-2 border-kraft/70 bg-white p-2 shadow-xl">
        {choices.map((e) => (
          <button
            key={e}
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg text-xl hover:bg-kraft/30"
            onClick={(ev) => {
              onChange(e);
              (ev.currentTarget.closest("details") as HTMLDetailsElement).open = false;
            }}
          >
            {e}
          </button>
        ))}
      </div>
    </details>
  );
}
