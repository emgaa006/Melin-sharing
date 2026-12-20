import Link from "next/link";

export function BowMark({ className = "h-6 w-6", color = "#d62839" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 40 28" className={className} aria-hidden="true">
      <path d="M20 15 C 14 4, 2 1, 3 11 C 4 19, 14 19, 20 15 Z" fill={color} />
      <path d="M20 15 C 26 4, 38 1, 37 11 C 36 19, 26 19, 20 15 Z" fill={color} />
      <path d="M18.5 17 L 13 27 L 16.5 25.5 L 18 28 L 21 17.5 Z M21.5 17 L 27 27 L 23.5 25.5 L 22 28 L 19 17.5 Z" fill={color} opacity=".8" />
      <rect x="16.5" y="11.5" width="7" height="7" rx="2.5" fill={color} />
    </svg>
  );
}

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="Tinybow home">
      <BowMark className="h-6 w-8" />
      <span className={`font-display text-[22px] font-semibold tracking-tight ${tone === "light" ? "text-tag" : "text-ink"}`}>
        tinybow
      </span>
    </Link>
  );
}
