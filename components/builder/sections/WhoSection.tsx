"use client";

import type { BuilderDraft } from "@/lib/draft";
import { OCCASION_IDS, OCCASIONS } from "@/lib/occasions";
import { RELATIONSHIPS, RELATIONSHIP_LABELS } from "@/lib/suggestions";
import { Chip, Section } from "../ui";

interface Props {
  draft: BuilderDraft;
  update: (patch: Partial<BuilderDraft>) => void;
  nameError?: boolean;
}

export function WhoSection({ draft, update, nameError }: Props) {
  function setOccasion(id: BuilderDraft["occasion"]) {
    const keepMelody = draft.melody !== OCCASIONS[draft.occasion].melody;
    update({ occasion: id, melody: keepMelody ? draft.melody : OCCASIONS[id].melody });
  }

  return (
    <Section title="Who's it for?" hint="The occasion sets the colors, the music and what falls from the sky.">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Occasion">
        {OCCASION_IDS.map((id) => (
          <Chip key={id} selected={draft.occasion === id} onClick={() => setOccasion(id)}>
            <span aria-hidden="true">{OCCASIONS[id].emoji}</span> {OCCASIONS[id].label}
          </Chip>
        ))}
      </div>

      <p className="mt-6 text-[14px] font-semibold text-ink/80">They are your</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Relationship">
        {RELATIONSHIPS.map((r) => (
          <Chip key={r} selected={draft.relationship === r} onClick={() => update({ relationship: r })}>
            {RELATIONSHIP_LABELS[r]}
          </Chip>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-ink/55">This only changes the suggestions you'll see.</p>

      <div className="relative mt-7 max-w-md">
        <div
          className="gift-tag grain relative py-5 pl-[19%] pr-6 shadow-[0_10px_24px_rgba(60,40,10,.18)]"
          style={{ background: "#f3e2bd" }}
        >
          <span className="absolute left-[7%] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-tag shadow-[inset_0_2px_3px_rgba(0,0,0,.3)]" />
          <label className="flex items-baseline gap-3 border-b-2 border-dashed border-[#b8935f]/60 pb-1">
            <span className="w-16 shrink-0 font-pen text-[30px] leading-none text-[#5a4325]">To:</span>
            <input
              value={draft.to}
              onChange={(e) => update({ to: e.target.value })}
              maxLength={40}
              placeholder="their name"
              aria-invalid={nameError && !draft.to.trim() ? true : undefined}
              className="min-w-0 flex-1 bg-transparent font-pen text-[32px] leading-tight text-ink placeholder:text-[#5a4325]/40 focus:outline-none"
            />
          </label>
          <label className="mt-3 flex items-baseline gap-3 border-b-2 border-dashed border-[#b8935f]/60 pb-1">
            <span className="w-16 shrink-0 font-pen text-[30px] leading-none text-[#5a4325]">From:</span>
            <input
              value={draft.from}
              onChange={(e) => update({ from: e.target.value })}
              maxLength={40}
              placeholder="your name"
              aria-invalid={nameError && !draft.from.trim() ? true : undefined}
              className="min-w-0 flex-1 bg-transparent font-pen text-[32px] leading-tight text-ink placeholder:text-[#5a4325]/40 focus:outline-none"
            />
          </label>
        </div>
        {nameError && (!draft.to.trim() || !draft.from.trim()) && (
          <p className="mt-2 text-[14px] font-semibold text-bow" role="alert">
            Write both names on the tag.
          </p>
        )}
      </div>
    </Section>
  );
}
