"use client";

import { useEffect, useState } from "react";
import type { Palette } from "@/lib/occasions";

interface Props {
  revealAt: string;
  from: string;
  palette: Palette;
  onDone: () => void;
}

function parts(ms: number) {
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export function Countdown({ revealAt, from, palette, onDone }: Props) {
  const target = Date.parse(revealAt);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (now !== null && now >= target) onDone();
  }, [now, target, onDone]);

  const left = parts(Math.max(0, target - (now ?? target)));
  const tiles: [number, string][] = [
    ...(left.days > 0 ? ([[left.days, left.days === 1 ? "day" : "days"]] as [number, string][]) : []),
    [left.hours, "hours"],
    [left.minutes, "min"],
    [left.seconds, "sec"],
  ];

  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-lg" style={{ color: palette.muted }}>
        {from} sent you a gift
      </p>
      <h1 className="mt-2 font-display text-[clamp(2.2rem,8vw,3rem)] font-semibold leading-tight">It opens in</h1>
      <div className="mt-8 flex gap-2.5" role="timer" aria-live="off">
        {tiles.map(([value, label]) => (
          <div
            key={label}
            className="flex w-[4.6rem] flex-col items-center rounded-2xl py-3 shadow-[0_10px_24px_rgba(0,0,0,.25)]"
            style={{ background: palette.paper, color: palette.paperInk }}
          >
            <span className="font-display text-[2.3rem] font-semibold tabular-nums leading-none">
              {now === null ? "–" : String(value).padStart(2, "0")}
            </span>
            <span className="mt-1.5 text-[12px] font-semibold opacity-70">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-6 text-[15px]" style={{ color: palette.muted }}>
        {now === null
          ? "\u00a0"
          : new Date(target).toLocaleString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
      </p>
    </div>
  );
}
