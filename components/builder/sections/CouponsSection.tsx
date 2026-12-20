"use client";

import { newItemId, type BuilderDraft } from "@/lib/draft";
import { LIMITS } from "@/lib/gift-schema";
import { COUPON_IDEAS, EMOJI_CHOICES } from "@/lib/suggestions";
import { AddButton, EmojiPicker, PremiumPill, RemoveButton, Section, SuggestionChip, TextInput } from "../ui";

export function CouponsSection({ draft, update }: { draft: BuilderDraft; update: (p: Partial<BuilderDraft>) => void }) {
  const list = draft.coupons;
  const full = list.length >= LIMITS.premium.coupons;
  const ideas = COUPON_IDEAS[draft.relationship].filter((c) => !list.some((x) => x.title === c.title));

  const add = (emoji = "🎟️", title = "") =>
    !full && update({ coupons: [...list, { id: newItemId(), emoji, title, note: "" }] });
  const change = (i: number, patch: Partial<BuilderDraft["coupons"][number]>) =>
    update({ coupons: list.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const remove = (i: number) => update({ coupons: list.filter((_, j) => j !== i) });

  return (
    <Section
      title="Coupons"
      hint={`Promises they can redeem, like breakfast in bed. They tap "Redeem" and you get the hint. ${LIMITS.free.coupons} are free.`}
    >
      <ul className="space-y-3">
        {list.map((c, i) => (
          <li key={c.id} className="rounded-2xl border-2 border-kraft/60 bg-white/70 p-3.5">
            <div className="flex items-start gap-3">
              <EmojiPicker value={c.emoji} onChange={(emoji) => change(i, { emoji })} choices={["🎟️", ...EMOJI_CHOICES]} />
              <div className="min-w-0 flex-1 space-y-2.5">
                <TextInput value={c.title} onChange={(e) => change(i, { title: e.target.value })} maxLength={60} placeholder="Breakfast in bed" aria-label={`Coupon ${i + 1}`} />
                <TextInput value={c.note} onChange={(e) => change(i, { note: e.target.value })} maxLength={120} placeholder="Small print (optional)" aria-label={`Coupon ${i + 1} small print`} />
              </div>
              <RemoveButton onClick={() => remove(i)} label={`Remove coupon ${i + 1}`} />
            </div>
            {i >= LIMITS.free.coupons && <PremiumPill className="mt-2" />}
          </li>
        ))}
      </ul>
      <AddButton onClick={() => add()} disabled={full}>
        Write your own coupon
      </AddButton>
      {ideas.length > 0 && !full && (
        <div className="mt-4 flex flex-wrap gap-2">
          {ideas.map((c) => (
            <SuggestionChip key={c.title} onClick={() => add(c.emoji, c.title)}>
              {c.emoji} {c.title}
            </SuggestionChip>
          ))}
        </div>
      )}
    </Section>
  );
}
