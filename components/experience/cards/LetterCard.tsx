import { readableOn } from "@/lib/color";
import type { Palette } from "@/lib/occasions";

interface Props {
  letter: string;
  signoff: string;
  from: string;
  palette: Palette;
}

export function LetterCard({ letter, signoff, from, palette }: Props) {
  return (
    <div className="relative mx-auto w-full max-w-md pt-7">
      <div
        className="absolute left-1/2 top-0 z-10 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full font-display text-2xl font-semibold shadow-[0_6px_14px_rgba(0,0,0,.3),inset_0_-3px_6px_rgba(0,0,0,.25)]"
        style={{ background: palette.accent2, color: readableOn(palette.accent2) }}
        aria-hidden="true"
      >
        {from.trim().charAt(0).toUpperCase()}
      </div>
      <article
        className="grain max-h-[68dvh] overflow-y-auto rounded-md px-7 pb-8 pt-12 shadow-[0_24px_50px_rgba(0,0,0,.35)] [overscroll-behavior:contain]"
        style={{ background: palette.paper, color: palette.paperInk, rotate: "0.6deg" }}
      >
        <p className="whitespace-pre-line font-display text-[17.5px] leading-[1.7] [font-variation-settings:'opsz'_14]">
          {letter}
        </p>
        <p className="mt-6 font-pen text-[30px] leading-[1.05]">
          {signoff}
          <br />
          {from}
        </p>
      </article>
    </div>
  );
}
