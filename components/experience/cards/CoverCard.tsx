import type { PublicGift } from "@/lib/gating";
import type { Palette } from "@/lib/occasions";

export function CoverCard({ gift, palette }: { gift: PublicGift; palette: Palette }) {
  return (
    <div className="flex flex-col items-center text-center">
      {gift.coverPhotoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={gift.coverPhotoUrl}
          alt=""
          className="mb-8 aspect-[4/5] w-56 -rotate-3 rounded-sm bg-white object-cover p-2.5 pb-9 shadow-[0_18px_40px_rgba(0,0,0,.35)]"
        />
      )}
      <h1 className="font-display text-[clamp(2.4rem,9vw,3.4rem)] font-semibold leading-[1.02] text-balance">
        {gift.headline}
      </h1>
      {gift.intro && (
        <p className="mt-5 max-w-[30ch] whitespace-pre-line text-lg leading-relaxed" style={{ color: palette.muted }}>
          {gift.intro}
        </p>
      )}
      <p className="mt-6 font-pen text-[34px] leading-none" style={{ color: palette.accent }}>
        {gift.from}
      </p>
    </div>
  );
}
