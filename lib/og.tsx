import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { mix } from "./color";
import type { Palette } from "./occasions";

export const OG_SIZE = { width: 1200, height: 630 };

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 600; style: "normal" }[]> | null = null;

export function ogFonts() {
  fonts ??= Promise.all([
    readFile(join(process.cwd(), "assets/fraunces-600.woff")),
    readFile(join(process.cwd(), "assets/nanum-pen-400.woff")),
  ]).then(([display, pen]) => [
    { name: "Fraunces", data: display, weight: 600 as const, style: "normal" as const },
    { name: "Pen", data: pen, weight: 400 as const, style: "normal" as const },
  ]);
  return fonts;
}

/** The wrapped present, drawn for social preview images. */
export function OgGiftBox({ palette, size = 380 }: { palette: Palette; size?: number }) {
  const ribbonLight = mix(palette.ribbon, "#ffffff", 0.38);
  const ribbonDark = mix(palette.ribbon, "#000000", 0.22);
  const lid = mix(palette.box, "#ffffff", 0.12);
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 280 308">
      <ellipse cx="140" cy="296" rx="112" ry="11" fill="rgba(0,0,0,.28)" />
      <rect x="22" y="128" width="236" height="168" rx="12" fill={palette.box} />
      <rect x="22" y="230" width="236" height="66" rx="12" fill={palette.boxShade} opacity=".55" />
      <rect x="124" y="128" width="32" height="168" fill={palette.ribbon} />
      <rect x="131" y="128" width="8" height="168" fill={ribbonLight} opacity=".7" />
      <rect x="10" y="96" width="260" height="46" rx="10" fill={lid} />
      <rect x="124" y="96" width="32" height="46" fill={palette.ribbon} />
      <rect x="10" y="134" width="260" height="8" rx="4" fill="rgba(0,0,0,.16)" />
      <path d="M140 98 C 118 60, 66 50, 72 84 C 76 106, 114 108, 140 98 Z" fill={palette.ribbon} />
      <path d="M140 98 C 162 60, 214 50, 208 84 C 204 106, 166 108, 140 98 Z" fill={palette.ribbon} />
      <path d="M140 98 C 122 78, 92 72, 92 88 C 94 98, 118 102, 140 98 Z" fill={ribbonDark} opacity=".55" />
      <path d="M140 98 C 158 78, 188 72, 188 88 C 186 98, 162 102, 140 98 Z" fill={ribbonDark} opacity=".55" />
      <rect x="128" y="86" width="24" height="22" rx="8" fill={palette.ribbon} />
    </svg>
  );
}
