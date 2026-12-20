"use client";

import type { BuilderDraft } from "@/lib/draft";
import { OCCASIONS } from "@/lib/occasions";
import { Label, Section, TextArea, TextInput } from "../ui";

export function MessageSection({ draft, update }: { draft: BuilderDraft; update: (p: Partial<BuilderDraft>) => void }) {
  const example = OCCASIONS[draft.occasion].headline(draft.to.trim() || "Anna");
  return (
    <Section title="First words" hint="The first thing they read after the bow comes off.">
      <Label htmlFor="headline">Headline</Label>
      <TextInput id="headline" value={draft.headline} onChange={(e) => update({ headline: e.target.value })} maxLength={80} placeholder={example} />
      <div className="mt-4">
        <Label htmlFor="intro">A line or two under it</Label>
        <TextArea
          id="intro"
          rows={3}
          value={draft.intro}
          onChange={(e) => update({ intro: e.target.value })}
          maxLength={280}
          placeholder="I couldn't fit what I wanted to give you in a box, so I made you this."
        />
      </div>
    </Section>
  );
}
