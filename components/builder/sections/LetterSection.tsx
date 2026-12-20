"use client";

import type { BuilderDraft } from "@/lib/draft";
import { LETTER_PROMPTS } from "@/lib/suggestions";
import { Label, Section, TextArea, TextInput } from "../ui";

export function LetterSection({ draft, update }: { draft: BuilderDraft; update: (p: Partial<BuilderDraft>) => void }) {
  return (
    <Section title="A letter" hint="The heart of the gift. It appears on paper, sealed with your initial.">
      <TextArea
        rows={9}
        value={draft.letter}
        onChange={(e) => update({ letter: e.target.value })}
        maxLength={2500}
        placeholder={`Dear ${draft.to.trim() || "Anna"},\n\n`}
        aria-label="Your letter"
      />
      <div className="mt-1.5 flex justify-between text-[13px] text-ink/55">
        <span>Stuck? Write about {LETTER_PROMPTS[draft.letter.length % LETTER_PROMPTS.length]}.</span>
        <span className="tabular-nums">{draft.letter.length} / 2500</span>
      </div>
      <div className="mt-4 max-w-xs">
        <Label htmlFor="signoff">Sign it off with</Label>
        <TextInput id="signoff" value={draft.signoff} onChange={(e) => update({ signoff: e.target.value })} maxLength={40} placeholder="With love," />
      </div>
    </Section>
  );
}
