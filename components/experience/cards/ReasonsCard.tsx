"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Palette } from "@/lib/occasions";

export function ReasonsCard({ title, reasons, palette }: { title: string; reasons: string[]; palette: Palette }) {
  const reduce = useReducedMotion();
  return (
    <div className="mx-auto w-full max-w-sm">
      <h2 className="text-center font-display text-[clamp(1.9rem,7vw,2.4rem)] font-semibold leading-tight text-balance">
        {title}
      </h2>
      <ul className="mt-8 space-y-4">
        {reasons.map((r, i) => (
          <motion.li
            key={`${i}-${r}`}
            className="flex items-start gap-3 text-[19px] leading-snug"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.32, duration: 0.45, ease: "easeOut" }}
          >
            <svg className="mt-1 h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2.1 0 3.6 1.2 5.4 3.2C13.8 6.2 15.3 5 17.4 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z"
                fill={palette.accent}
              />
            </svg>
            <span>{r}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
