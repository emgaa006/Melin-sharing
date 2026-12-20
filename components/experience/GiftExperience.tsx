"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createMusicBox, type MusicBox } from "@/components/audio/music-box";
import { Particles } from "@/components/effects/Particles";
import { isMyGift } from "@/lib/client/local-gifts";
import type { PublicGift } from "@/lib/gating";
import { OCCASIONS } from "@/lib/occasions";
import { Countdown } from "./Countdown";
import { GiftBox } from "./GiftBox";
import { StoryPlayer } from "./StoryPlayer";

type Phase = "countdown" | "wrapped" | "story";

interface Props {
  gift: PublicGift;
  /** builder preview or the maker looking at their own gift: no open tracking */
  preview?: boolean;
  /** rendered inside a container (phone mockup) instead of full screen */
  embedded?: boolean;
  /** skip the wrapped box (arriving from the landing page's box, already unwrapped) */
  startOpen?: boolean;
}

export function GiftExperience({ gift, preview = false, embedded = false, startOpen = false }: Props) {
  const occasion = OCCASIONS[gift.occasion];
  const p = occasion.palette;
  const [phase, setPhase] = useState<Phase>(() =>
    gift.revealAt && Date.parse(gift.revealAt) > Date.now() ? "countdown" : startOpen ? "story" : "wrapped",
  );
  const [burst, setBurst] = useState(0);
  const [muted, setMuted] = useState(false);
  const [run, setRun] = useState(0);
  const [boxScale, setBoxScale] = useState(1);
  const music = useRef<MusicBox | null>(null);
  const fill = embedded ? "h-full" : "min-h-dvh";

  useEffect(() => {
    if (embedded) return;
    const fit = () => setBoxScale(window.innerWidth < 380 ? 0.86 : 1);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [embedded]);

  useEffect(() => () => music.current?.dispose(), []);

  // Arriving already unwrapped: celebrate, and play music if the visitor has interacted with the site.
  useEffect(() => {
    if (!startOpen || phase !== "story") return;
    setBurst((b) => b + 1);
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (gift.melody !== "none" && activation?.hasBeenActive) {
      music.current ??= createMusicBox();
      music.current.play(gift.melody);
    }
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unlock = useCallback(() => setPhase("wrapped"), []);

  function onOpenStart() {
    setBurst((b) => b + 1);
    if (gift.melody !== "none") {
      music.current ??= createMusicBox();
      music.current.setMuted(muted);
      music.current.play(gift.melody);
    }
    if (!preview && gift.id !== "demo" && !isMyGift(gift.id)) {
      fetch(`/api/gifts/${gift.id}/open`, { method: "POST", keepalive: true }).catch(() => {});
    }
  }

  function replay() {
    music.current?.stop();
    setRun((r) => r + 1);
    setPhase("wrapped");
  }

  function toggleMute() {
    const m = !muted;
    setMuted(m);
    music.current?.setMuted(m);
  }

  return (
    <div
      className={`relative w-full overflow-hidden ${fill}`}
      style={{ background: `radial-gradient(120% 85% at 50% 0%, ${p.bg2} 0%, ${p.bg} 72%)`, color: p.ink }}
    >
      <Particles
        mode={occasion.effect}
        colors={p.particles}
        burstColors={[p.accent, p.accent2, "#ffffff", ...p.particles]}
        burst={burst}
        density={embedded ? 0.6 : 1}
        className={embedded ? "pointer-events-none absolute inset-0 h-full w-full" : undefined}
      />

      {gift.melody !== "none" && (
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          aria-label={muted ? "Turn sound on" : "Turn sound off"}
          className="absolute right-3 top-[max(8px,env(safe-area-inset-top))] z-20 grid h-11 w-11 place-items-center rounded-full"
          style={{ color: p.ink, background: `${p.ink}14` }}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
            {muted ? (
              <path d="M17 9l4 6M21 9l-4 6" strokeLinecap="round" />
            ) : (
              <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
            )}
          </svg>
        </button>
      )}

      {phase === "countdown" && gift.revealAt && (
        <div className={`relative z-10 flex flex-col items-center justify-center px-6 py-12 ${fill}`}>
          <Countdown revealAt={gift.revealAt} from={gift.from} palette={p} onDone={unlock} />
        </div>
      )}

      {phase === "wrapped" && (
        <div className={`relative z-10 flex flex-col items-center justify-center px-4 py-10 ${fill}`}>
          <p className="mb-4 max-w-[22ch] text-center font-display text-[clamp(1.5rem,6vw,2rem)] font-semibold leading-tight text-balance">
            {gift.from} sent you a gift
          </p>
          <GiftBox
            key={run}
            palette={p}
            to={gift.to}
            from={gift.from}
            onOpenStart={onOpenStart}
            onOpened={() => setPhase("story")}
            scale={embedded ? 0.74 : boxScale}
          />
        </div>
      )}

      {phase === "story" && (
        <StoryPlayer
          key={run}
          gift={gift}
          palette={p}
          emoji={occasion.emoji}
          onFinale={() => setBurst((b) => b + 1)}
          onReplay={replay}
          onSongPlay={() => music.current?.stop()}
          preview={preview}
          embedded={embedded}
        />
      )}
    </div>
  );
}
