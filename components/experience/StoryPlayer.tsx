"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildCards, type Card } from "@/lib/cards";
import type { PublicGift } from "@/lib/gating";
import type { Palette } from "@/lib/occasions";
import { CouponsCard } from "./cards/CouponsCard";
import { CoverCard } from "./cards/CoverCard";
import { FinaleCard } from "./cards/FinaleCard";
import { LetterCard } from "./cards/LetterCard";
import { MemoryCard } from "./cards/MemoryCard";
import { ReasonsCard } from "./cards/ReasonsCard";
import { SongCard } from "./cards/SongCard";

interface Props {
  gift: PublicGift;
  palette: Palette;
  emoji: string;
  onFinale: () => void;
  onReplay: () => void;
  onSongPlay: () => void;
  preview?: boolean;
  embedded?: boolean;
}

// Taps on controls never turn the page; [data-no-tap] areas still allow swipes.
const CONTROLS = "button, a, input, textarea, select, label";

export function StoryPlayer({ gift, palette, emoji, onFinale, onReplay, onSongPlay, preview, embedded }: Props) {
  const cards = useMemo(() => buildCards(gift), [gift]);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const start = useRef<{ x: number; y: number } | null>(null);
  const memoryCount = gift.memories.filter((m) => m.title || m.text || m.photoUrl).length;
  const card = cards[Math.min(index, cards.length - 1)];

  const go = useCallback(
    (d: number) => {
      setIndex((i) => {
        const n = Math.min(cards.length - 1, Math.max(0, i + d));
        if (n !== i) setDir(d);
        return n;
      });
    },
    [cards.length],
  );

  useEffect(() => {
    if (card.kind === "finale") onFinale();
    // fire once per arrival on the finale
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable]") || (e.key === " " && t.closest("button, a")))) return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      }
    };
    if (embedded) return;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, embedded]);

  function onPointerDown(e: React.PointerEvent) {
    start.current = { x: e.clientX, y: e.clientY };
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    const s = start.current;
    start.current = null;
    const target = e.target as HTMLElement;
    if (!s || target.closest(CONTROLS)) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      go(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && !target.closest("[data-no-tap]")) {
      const rect = e.currentTarget.getBoundingClientRect();
      go(e.clientX - rect.left < rect.width / 3 ? -1 : 1);
    }
  }

  function render(c: Card) {
    switch (c.kind) {
      case "cover":
        return <CoverCard gift={gift} palette={palette} />;
      case "memory": {
        const number = gift.memories.slice(0, c.index + 1).filter((m) => m.title || m.text || m.photoUrl).length;
        return <MemoryCard memory={gift.memories[c.index]} number={number} total={memoryCount} palette={palette} />;
      }
      case "reasons":
        return <ReasonsCard title={gift.reasonsTitle} reasons={gift.reasons} palette={palette} />;
      case "letter":
        return <LetterCard letter={gift.letter} signoff={gift.signoff} from={gift.from} palette={palette} />;
      case "coupons":
        return <CouponsCard giftId={gift.id} coupons={gift.coupons} from={gift.from} palette={palette} />;
      case "song":
        return <SongCard url={gift.song!.url} palette={palette} emoji={emoji} onPlay={onSongPlay} />;
      case "finale":
        return <FinaleCard gift={gift} onReplay={onReplay} preview={preview} />;
    }
  }

  const offset = reduce ? 0 : 44;

  return (
    <div className={`relative z-10 flex flex-col ${embedded ? "h-full" : "min-h-dvh"}`}>
      <div className="flex gap-1.5 px-4 pr-16 pt-[max(16px,env(safe-area-inset-top))]" aria-hidden="true">
        {cards.map((_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full" style={{ background: `${palette.ink}2e` }}>
            <span
              className="block h-full rounded-full transition-[width] duration-300"
              style={{ width: i <= index ? "100%" : "0%", background: palette.ink }}
            />
          </span>
        ))}
      </div>

      <div
        className="flex flex-1 touch-pan-y items-center justify-center px-6 py-8"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        aria-live="polite"
      >
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={index}
            custom={dir}
            className="w-full max-w-md"
            variants={{
              enter: (d: number) => ({ x: d * offset, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: -d * offset, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduce ? 0.15 : 0.32, ease: [0.25, 0.8, 0.3, 1] }}
          >
            {render(card)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-5 pb-[max(18px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          aria-label="Previous page"
          className="grid h-11 w-11 place-items-center rounded-full border-2 text-xl disabled:opacity-25"
          style={{ borderColor: `${palette.ink}38`, color: palette.ink }}
        >
          ‹
        </button>
        <span className="min-w-[7.5rem] text-center text-[13px] font-medium" style={{ color: palette.muted }}>
          {index === 0 ? "Tap or swipe" : `${index + 1} of ${cards.length}`}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={index === cards.length - 1}
          aria-label="Next page"
          className="grid h-11 w-11 place-items-center rounded-full border-2 text-xl disabled:opacity-25"
          style={{ borderColor: `${palette.ink}38`, color: palette.ink }}
        >
          ›
        </button>
      </div>
    </div>
  );
}
