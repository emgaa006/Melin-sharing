import type { PublicMemory } from "@/lib/gating";
import type { Palette } from "@/lib/occasions";

interface Props {
  memory: PublicMemory;
  number: number;
  total: number;
  palette: Palette;
}

export function MemoryCard({ memory, number, total, palette }: Props) {
  const tilt = number % 2 === 0 ? "rotate-2" : "-rotate-2";
  return (
    <div className="flex flex-col items-center text-center">
      <p className="mb-6 text-sm font-medium" style={{ color: palette.muted }}>
        Memory {number} of {total}
      </p>
      {memory.photoUrl ? (
        <figure className={`mb-7 w-64 ${tilt} rounded-sm bg-white p-2.5 pb-3 shadow-[0_18px_40px_rgba(0,0,0,.35)]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={memory.photoUrl} alt="" className="aspect-square w-full object-cover" />
          {memory.emoji && <figcaption className="pt-2 text-2xl">{memory.emoji}</figcaption>}
        </figure>
      ) : (
        memory.emoji && (
          <div
            className={`mb-7 grid h-28 w-28 ${tilt} place-items-center rounded-full text-6xl shadow-[0_10px_30px_rgba(0,0,0,.2)]`}
            style={{ background: palette.paper }}
            aria-hidden="true"
          >
            {memory.emoji}
          </div>
        )
      )}
      {memory.title && (
        <h2 className="font-display text-[clamp(1.9rem,7vw,2.5rem)] font-semibold leading-tight text-balance">
          {memory.title}
        </h2>
      )}
      {memory.text && (
        <p className="mt-4 max-w-[34ch] whitespace-pre-line text-lg leading-relaxed" style={{ color: palette.muted }}>
          {memory.text}
        </p>
      )}
    </div>
  );
}
