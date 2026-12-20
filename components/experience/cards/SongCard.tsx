import type { Palette } from "@/lib/occasions";
import { buttonStyles } from "../theme";

function serviceName(url: string): string {
  const host = new URL(url).hostname;
  if (host.includes("spotify")) return "Spotify";
  if (host.includes("apple")) return "Apple Music";
  if (host.includes("youtu")) return "YouTube";
  if (host.includes("soundcloud")) return "SoundCloud";
  if (host.includes("tidal")) return "Tidal";
  if (host.includes("deezer")) return "Deezer";
  return "your music app";
}

export function SongCard({ url, palette, emoji, onPlay }: { url: string; palette: Palette; emoji: string; onPlay: () => void }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div
        className="relative h-56 w-56 animate-[spin_7s_linear_infinite] rounded-full shadow-[0_20px_45px_rgba(0,0,0,.4)] motion-reduce:animate-none"
        style={{
          background:
            "repeating-radial-gradient(circle, #151515 0 2px, #222 2px 4px), radial-gradient(circle, #222, #0d0d0d)",
        }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-3xl"
          style={{ background: palette.accent }}
        >
          {emoji}
        </div>
        <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black" />
      </div>
      <h2 className="mt-9 font-display text-[clamp(1.9rem,7vw,2.4rem)] font-semibold">Our song</h2>
      <p className="mt-2 text-lg" style={{ color: palette.muted }}>
        Press play when you&apos;re ready.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onPlay}
        className="mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[17px] font-bold shadow-lg"
        style={buttonStyles(palette).primary}
      >
        Play on {serviceName(url)}
      </a>
    </div>
  );
}
