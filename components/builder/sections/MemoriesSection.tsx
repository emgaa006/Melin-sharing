"use client";

import { newItemId, type BuilderDraft } from "@/lib/draft";
import { LIMITS } from "@/lib/gift-schema";
import { EMOJI_CHOICES, MEMORY_PROMPTS } from "@/lib/suggestions";
import { PhotoPicker } from "../PhotoPicker";
import { AddButton, EmojiPicker, PremiumPill, RemoveButton, Section, SuggestionChip, TextArea, TextInput } from "../ui";

interface Props {
  draft: BuilderDraft;
  update: (p: Partial<BuilderDraft>) => void;
  photos: Record<string, string>;
  onPhoto: (slot: string, file: File) => void;
  onRemovePhoto: (slot: string) => void;
  busySlot: string | null;
}

export function MemoriesSection({ draft, update, photos, onPhoto, onRemovePhoto, busySlot }: Props) {
  const list = draft.memories;
  const full = list.length >= LIMITS.premium.memories;

  function add(title = "") {
    if (full) return;
    update({ memories: [...list, { id: newItemId(), emoji: "✨", title, text: "" }] });
  }
  function change(i: number, patch: Partial<BuilderDraft["memories"][number]>) {
    update({ memories: list.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  }
  function remove(i: number) {
    const m = list[i];
    if (photos[m.id]) onRemovePhoto(m.id);
    update({ memories: list.filter((_, j) => j !== i) });
  }

  const unused = MEMORY_PROMPTS.filter((p) => !list.some((m) => m.title === p));

  return (
    <Section
      title="Memories"
      hint={`Moments you shared. Each one gets its own page. ${LIMITS.free.memories} are free; up to ${LIMITS.premium.memories} with Premium.`}
    >
      <ol className="space-y-4">
        {list.map((m, i) => (
          <li key={m.id} className="rounded-2xl border-2 border-kraft/60 bg-white/70 p-3.5">
            <div className="flex items-start gap-3">
              <EmojiPicker value={m.emoji} onChange={(emoji) => change(i, { emoji })} choices={EMOJI_CHOICES} />
              <div className="min-w-0 flex-1 space-y-2.5">
                <TextInput
                  value={m.title}
                  onChange={(e) => change(i, { title: e.target.value })}
                  maxLength={60}
                  placeholder="The day we met"
                  aria-label={`Memory ${i + 1} title`}
                />
                <TextArea
                  rows={2}
                  value={m.text}
                  onChange={(e) => change(i, { text: e.target.value })}
                  maxLength={400}
                  placeholder="What happened, and why you still think about it."
                  aria-label={`Memory ${i + 1} story`}
                />
                <PhotoPicker
                  url={photos[m.id]}
                  label={`Photo for memory ${i + 1}`}
                  onPick={(f) => onPhoto(m.id, f)}
                  onRemove={() => onRemovePhoto(m.id)}
                  busy={busySlot === m.id}
                />
              </div>
              <RemoveButton onClick={() => remove(i)} label={`Remove memory ${i + 1}`} />
            </div>
            {i >= LIMITS.free.memories && <PremiumPill className="mt-2" />}
          </li>
        ))}
      </ol>
      <AddButton onClick={() => add()} disabled={full}>
        Add a memory
      </AddButton>
      {unused.length > 0 && !full && (
        <div className="mt-4 flex flex-wrap gap-2">
          {unused.map((p) => (
            <SuggestionChip key={p} onClick={() => add(p)}>
              {p}
            </SuggestionChip>
          ))}
        </div>
      )}
    </Section>
  );
}
