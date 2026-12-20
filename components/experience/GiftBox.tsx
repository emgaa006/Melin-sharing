"use client";

import { useState } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { mix, withAlpha } from "@/lib/color";
import type { Palette } from "@/lib/occasions";

interface Props {
  palette: Palette;
  to: string;
  from: string;
  /** fires the moment the lid comes off (start confetti + music here) */
  onOpenStart?: () => void;
  /** fires once the box is gone */
  onOpened?: () => void;
  hint?: string;
  scale?: number;
  className?: string;
}

const W = 280;
const H = 330;

export function GiftBox({ palette, to, from, onOpenStart, onOpened, hint = "Tap to unwrap", scale = 1, className }: Props) {
  const [scope, animate] = useAnimate();
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotion();

  const box = palette.box;
  const boxLight = mix(box, "#ffffff", 0.14);
  const boxDark = palette.boxShade;
  const ribbon = palette.ribbon;
  const ribbonLight = mix(ribbon, "#ffffff", 0.38);
  const ribbonDark = mix(ribbon, "#000000", 0.22);
  const pattern = withAlpha(mix(box, "#ffffff", 0.6), 0.13);

  async function open() {
    if (opening) return;
    setOpening(true);
    if (reduce) {
      onOpenStart?.();
      await animate(scope.current, { opacity: 0 }, { duration: 0.35 });
      onOpened?.();
      return;
    }
    await animate(".gb-whole", { rotate: [0, -5, 5, -4, 3, 0], scale: [1, 1.04, 1] }, { duration: 0.5, ease: "easeInOut" });
    animate(".gb-tag", { rotate: 50, y: 260, x: 50, opacity: 0 }, { duration: 0.8, ease: [0.5, 0, 0.9, 0.6] });
    await animate(".gb-bow", { scale: [1, 1.22, 0], rotate: [0, -10, 30], opacity: [1, 1, 0] }, { duration: 0.34, ease: "easeIn" });
    onOpenStart?.();
    animate(".gb-rays", { opacity: [0, 1, 0], scale: [0.3, 1.5, 2.1], rotate: [0, 35] }, { duration: 1.3, ease: "easeOut" });
    animate(".gb-glow", { opacity: [0, 1, 0] }, { duration: 1.2, ease: "easeOut" });
    await animate(".gb-lid", { y: -340, x: 80, rotate: 38, opacity: [1, 1, 0] }, { duration: 0.8, ease: [0.15, 0.75, 0.4, 1] });
    await animate(".gb-body", { y: 70, scale: 0.85, opacity: 0 }, { duration: 0.45, ease: "easeIn" });
    onOpened?.();
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={opening}
      aria-label={`Unwrap your gift from ${from}`}
      className={`group relative block cursor-pointer select-none rounded-3xl disabled:cursor-default ${className ?? ""}`}
      style={{ width: W * scale, height: (H + 56) * scale }}
    >
      <span
        ref={scope}
        className="absolute left-0 top-0 block origin-top-left"
        style={{ width: W, height: H + 56, transform: `scale(${scale})` }}
      >
        <motion.span
          className="gb-whole absolute inset-x-0 top-0 block"
          style={{ height: H }}
          animate={opening || reduce ? { y: 0 } : { y: [0, -7, 0] }}
          transition={opening || reduce ? { duration: 0.2 } : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* floor shadow */}
          <span
            className="absolute left-1/2 block -translate-x-1/2 rounded-[50%]"
            style={{ top: 300, width: 230, height: 26, background: "rgba(0,0,0,.28)", filter: "blur(10px)" }}
          />

          {/* box body */}
          <motion.span className="gb-body absolute block" style={{ left: 0, top: 140, width: W, height: 170 }}>
            <svg width={W} height={170} viewBox={`0 0 ${W} 170`} aria-hidden="true">
              <defs>
                <linearGradient id="gb-body" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={box} />
                  <stop offset="1" stopColor={boxDark} />
                </linearGradient>
                <linearGradient id="gb-ribbon-v" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor={ribbonDark} />
                  <stop offset=".45" stopColor={ribbonLight} />
                  <stop offset="1" stopColor={ribbon} />
                </linearGradient>
                <pattern id="gb-paper" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="5" height="14" fill={pattern} />
                </pattern>
              </defs>
              <rect x="22" y="0" width="236" height="168" rx="12" fill="url(#gb-body)" />
              <rect x="22" y="0" width="236" height="168" rx="12" fill="url(#gb-paper)" />
              <rect x="124" y="0" width="32" height="168" fill="url(#gb-ribbon-v)" />
              <rect x="22" y="0" width="236" height="14" fill="rgba(0,0,0,.2)" />
            </svg>
          </motion.span>

          {/* light that escapes when the lid comes off */}
          <motion.span
            className="gb-glow absolute block rounded-full"
            style={{
              left: W / 2 - 150,
              top: 0,
              width: 300,
              height: 300,
              opacity: 0,
              background: "radial-gradient(circle, rgba(255,247,214,.95) 0%, rgba(255,236,170,.45) 35%, transparent 68%)",
            }}
          />
          <motion.span
            className="gb-rays absolute block rounded-full"
            style={{
              left: W / 2 - 260,
              top: 140 - 260,
              width: 520,
              height: 520,
              opacity: 0,
              background:
                "repeating-conic-gradient(from 0deg, rgba(255,240,196,.6) 0deg 6deg, transparent 6deg 22deg)",
              WebkitMaskImage: "radial-gradient(circle, #000 12%, transparent 62%)",
              maskImage: "radial-gradient(circle, #000 12%, transparent 62%)",
            }}
          />

          {/* lid with the bow on it */}
          <motion.span className="gb-lid absolute block" style={{ left: 0, top: 42, width: W, height: 112 }}>
            <svg
              className="absolute"
              style={{ left: 0, top: 54 }}
              width={W}
              height={56}
              viewBox={`0 0 ${W} 56`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="gb-lid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={boxLight} />
                  <stop offset="1" stopColor={box} />
                </linearGradient>
                <linearGradient id="gb-ribbon-l" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor={ribbonDark} />
                  <stop offset=".45" stopColor={ribbonLight} />
                  <stop offset="1" stopColor={ribbon} />
                </linearGradient>
              </defs>
              <rect x="10" y="6" width="260" height="46" rx="10" fill="url(#gb-lid)" />
              <rect x="10" y="6" width="260" height="46" rx="10" fill="url(#gb-paper)" />
              <rect x="124" y="6" width="32" height="46" fill="url(#gb-ribbon-l)" />
              <rect x="10" y="44" width="260" height="8" rx="4" fill="rgba(0,0,0,.16)" />
              <rect x="20" y="9" width="240" height="3" rx="1.5" fill="rgba(255,255,255,.22)" />
            </svg>
            <motion.span className="gb-bow absolute block" style={{ left: 52, top: -8, width: 176, height: 99 }}>
              <svg width="176" height="99" viewBox="0 0 160 90" aria-hidden="true">
                <path d="M80 62 C 60 28, 14 18, 20 48 C 24 68, 58 70, 80 62 Z" fill={ribbon} />
                <path d="M80 62 C 100 28, 146 18, 140 48 C 136 68, 102 70, 80 62 Z" fill={ribbon} />
                <path d="M80 62 C 64 44, 36 38, 36 52 C 38 61, 60 65, 80 62 Z" fill={ribbonDark} opacity=".55" />
                <path d="M80 62 C 96 44, 124 38, 124 52 C 122 61, 100 65, 80 62 Z" fill={ribbonDark} opacity=".55" />
                <path d="M30 34 C 40 26, 54 28, 62 36" stroke={ribbonLight} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
                <path d="M130 34 C 120 26, 106 28, 98 36" stroke={ribbonLight} strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
                <path d="M75 66 L 56 90 L 65 86 L 69 92 L 81 68 Z" fill={ribbonDark} />
                <path d="M85 66 L 104 90 L 95 86 L 91 92 L 79 68 Z" fill={ribbonDark} />
                <rect x="69" y="51" width="22" height="20" rx="7" fill={ribbon} />
                <rect x="73" y="54" width="9" height="5" rx="2.5" fill={ribbonLight} opacity=".6" />
              </svg>
            </motion.span>
          </motion.span>

          {/* gift tag on a string */}
          <motion.span
            className="gb-tag absolute block"
            style={{ left: 150, top: 100, width: 140, height: 120, transformOrigin: "6px 6px" }}
          >
            <svg className="absolute left-0 top-0" width="60" height="60" viewBox="0 0 60 60" aria-hidden="true">
              <path d="M4 4 C 18 20, 30 34, 46 52" stroke="#8a6a3e" strokeWidth="1.6" fill="none" />
            </svg>
            <span
              className="gift-tag absolute block animate-[tag-sway_4s_ease-in-out_infinite] px-3 py-2 text-left"
              style={{
                left: 34,
                top: 44,
                width: 138,
                background: "#f3e2bd",
                color: "#3b2c1a",
                boxShadow: "0 6px 14px rgba(0,0,0,.25)",
                transformOrigin: "8px 50%",
                rotate: "10deg",
              }}
            >
              <span className="absolute block rounded-full" style={{ left: 9, top: "calc(50% - 4px)", width: 8, height: 8, background: "rgba(0,0,0,.35)" }} />
              <span className="block truncate pl-[18px] font-pen text-[21px] leading-[22px]">To: {to}</span>
              <span className="block truncate pl-[18px] font-pen text-[21px] leading-[22px]">From: {from}</span>
            </span>
          </motion.span>
        </motion.span>

        <span
          className={`absolute inset-x-0 block text-center text-[15px] font-semibold tracking-wide transition-opacity duration-300 ${opening ? "opacity-0" : "opacity-90"}`}
          style={{ top: H + 14, color: palette.ink }}
        >
          <span className="inline-block animate-[hint-pulse_2.4s_ease-in-out_infinite]">{hint}</span>
        </span>
      </span>
    </button>
  );
}
