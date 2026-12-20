"use client";

import type { BuilderDraft } from "@/lib/draft";
import { LIMITS } from "@/lib/gift-schema";
import { REASON_IDEAS, defaultReasonsTitle } from "@/lib/suggestions";
import { AddButton, Label, PremiumPill, RemoveButton, Section, SuggestionChip, TextInput } from "../ui";

export function ReasonsSection({ draft, update }: { draft: BuilderDraft; update: (p: Partial<BuilderDraft>) => void }) {
  const list = draft.reasons;
  const full = list.length >= LIMITS.premium.reasons;
  const ideas = REASON_IDEAS[draft.relationship].filter((r) => !list.includes(r));

  const add = (text = "") => !full && update({ reasons: [...list, text] });
  const change = (i: number, v: string) => update({ reasons: list.map((r, j) => (j === i ? v : r)) });
  const remove = (i: number) => update({ reasons: list.filter((_, j) => j !== i) });

  return (
    <Section title="The little things" hint={`A list that appears one line at a time. ${LIMITS.free.reasons} lines are free.`}>
      <Label htmlFor="reasons-title">Title</Label>
      <TextInput
        id="reasons-title"
        value={draft.reasonsTitle}
        onChange={(e) => update({ reasonsTitle: e.target.value })}
        maxLength={60}
        placeholder={defaultReasonsTitle(draft.occasion, draft.relationship)}
      />
      <ul className="mt-4 space-y-2.5">
        {list.map((r, i) => (
          <li key={i} className="flex items-center gap-2">
            <TextInput value={r} onChange={(e) => change(i, e.target.value)} maxLength={100} placeholder="Your laugh" aria-label={`Line ${i + 1}`} />
            {i >= LIMITS.free.reasons && <PremiumPill />}
            <RemoveButton onClick={() => remove(i)} label={`Remove line ${i + 1}`} />
          </li>
        ))}
      </ul>
      <AddButton onClick={() => add()} disabled={full}>
        Add a line
      </AddButton>
      {ideas.length > 0 && !full && (
        <div className="mt-4 flex flex-wrap gap-2">
          {ideas.map((r) => (
            <SuggestionChip key={r} onClick={() => add(r)}>
              {r}
            </SuggestionChip>
          ))}
        </div>
      )}
    </Section>
  );
}
