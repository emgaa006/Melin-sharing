"use client";

import { useEffect, useRef, useState } from "react";
import { createMusicBox, type MusicBox } from "@/components/audio/music-box";
import type { BuilderDraft } from "@/lib/draft";
import { MELODIES, MELODY_IDS, type MelodyId } from "@/lib/melodies";
import { PhotoPicker } from "../PhotoPicker";
import { Label, PremiumPill, Section, TextInput } from "../ui";

interface Props {
  draft: BuilderDraft;
  update: (p: Partial<BuilderDraft>) => void;
  photos: Record<string, string>;
  onPhoto: (slot: string, file: File) => void;
  onRemovePhoto: (slot: string) => void;
  busySlot: string | null;
}

export function ExtrasSection({ draft, update, photos, onPhoto, onRemovePhoto, busySlot }: Props) {
  const box = useRef<MusicBox | null>(null);
  const [playing, setPlaying] = useState<MelodyId | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      box.current?.dispose();
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function preview(id: MelodyId) {
    box.current ??= createMusicBox();
    if (playing === id) {
      box.current.stop();
      setPlaying(null);
      return;
    }
    box.current.play(id, 1);
    setPlaying(id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPlaying(null), 9000);
  }

  return (
    <Section title="Finishing touches">
      <fieldset>
        <legend className="mb-2 text-[14px] font-semibold text-ink/80">Music box melody</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[...MELODY_IDS, "none" as const].map((id) => (
            <label
              key={id}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 ${
                draft.melody === id ? "border-spruce bg-white" : "border-kraft/60 bg-white/60"
              }`}
            >
              <input
                type="radio"
                name="melody"
                checked={draft.melody === id}
                onChange={() => update({ melody: id })}
                className="accent-spruce"
              />
              <span className="flex-1 text-[15px]">{id === "none" ? "No music" : MELODIES[id].title}</span>
              {id !== "none" && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    preview(id);
                  }}
                  className="rounded-full bg-kraft/40 px-2.5 py-1 text-[12px] font-semibold text-ink/80"
                  aria-label={`${playing === id ? "Stop" : "Play"} ${MELODIES[id].title}`}
                >
                  {playing === id ? "Stop" : "Play"}
                </button>
              )}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7">
        <Label htmlFor="song">Your song (optional)</Label>
        <TextInput
          id="song"
          type="url"
          inputMode="url"
          value={draft.songUrl}
          onChange={(e) => update({ songUrl: e.target.value })}
          placeholder="Paste a Spotify, Apple Music or YouTube link"
        />
        <p className="mt-1.5 text-[13px] text-ink/55">They get a button to play it at the end.</p>
      </div>

      <div className="mt-7">
        <div className="mb-1.5 flex items-center gap-2">
          <label htmlFor="reveal" className="text-[14px] font-semibold text-ink/80">
            Keep it wrapped until
          </label>
          <PremiumPill />
        </div>
        <div className="flex items-center gap-3">
          <TextInput
            id="reveal"
            type="datetime-local"
            value={draft.revealAt}
            onChange={(e) => update({ revealAt: e.target.value })}
            className="max-w-[16rem]"
          />
          {draft.revealAt && (
            <button type="button" onClick={() => update({ revealAt: "" })} className="text-[14px] text-ink/60 underline">
              Clear
            </button>
          )}
        </div>
        <p className="mt-1.5 text-[13px] text-ink/55">Until then they see a countdown. Christmas Eve at 18:00 works well.</p>
      </div>

      <div className="mt-7">
        <p className="mb-2 text-[14px] font-semibold text-ink/80">Cover photo</p>
        <PhotoPicker
          url={photos.cover}
          label="Cover photo"
          onPick={(f) => onPhoto("cover", f)}
          onRemove={() => onRemovePhoto("cover")}
          busy={busySlot === "cover"}
        />
      </div>
    </Section>
  );
}
