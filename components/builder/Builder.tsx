"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GiftExperience } from "@/components/experience/GiftExperience";
import { compressImage } from "@/lib/client/image";
import { getToken, listGifts, rememberGift } from "@/lib/client/local-gifts";
import { listPending, movePending, putPending, removePending } from "@/lib/client/pending-photos";
import { draftToPreview, emptyDraft, fromOwnerGift, premiumUsage, toContent, type BuilderDraft } from "@/lib/draft";
import type { OwnerGift } from "@/lib/gating";
import { isOccasionId } from "@/lib/occasions";
import { PhonePreview } from "./PhonePreview";
import { CouponsSection } from "./sections/CouponsSection";
import { ExtrasSection } from "./sections/ExtrasSection";
import { LetterSection } from "./sections/LetterSection";
import { MemoriesSection } from "./sections/MemoriesSection";
import { MessageSection } from "./sections/MessageSection";
import { ReasonsSection } from "./sections/ReasonsSection";
import { WhoSection } from "./sections/WhoSection";
import { UpgradeDialog } from "./UpgradeDialog";

const DRAFT_KEY = "tinybow:draft";

interface Props {
  priceLabel: string;
}

export function Builder({ priceLabel }: Props) {
  const params = useSearchParams();
  const editId = params.get("edit");
  const owner = editId ?? "draft";

  const [draft, setDraft] = useState<BuilderDraft>(() => emptyDraft());
  const [ready, setReady] = useState(false);
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [premium, setPremium] = useState(false);
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);
  const [upgrade, setUpgrade] = useState<{ id: string; token: string; usage: string[] } | null>(null);
  const [upgradeBusy, setUpgradeBusy] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [hasGifts, setHasGifts] = useState(false);
  const objectUrls = useRef<string[]>([]);

  const update = useCallback((patch: Partial<BuilderDraft>) => setDraft((d) => ({ ...d, ...patch })), []);

  // Load: an existing gift (edit), or the saved draft, or a fresh one.
  useEffect(() => {
    let cancelled = false;
    setHasGifts(listGifts().length > 0);
    (async () => {
      if (editId) {
        const token = getToken(editId);
        const res = await fetch(`/api/gifts/${editId}`, { headers: token ? { "x-edit-token": token } : {} });
        if (!res.ok) {
          if (!cancelled) setError("This gift can only be edited from the browser it was made in, or from its private link.");
        } else {
          const { gift } = (await res.json()) as { gift: OwnerGift };
          if (!cancelled) {
            setDraft(fromOwnerGift(gift));
            setPremium(gift.premium);
            setPhotos(gift.photoUrls);
          }
        }
      } else {
        try {
          const saved = window.localStorage.getItem(DRAFT_KEY);
          const occasion = params.get("occasion");
          if (saved) setDraft({ ...emptyDraft(), ...(JSON.parse(saved) as BuilderDraft) });
          else if (isOccasionId(occasion)) setDraft(emptyDraft(occasion));
        } catch {
          /* ignore a broken draft */
        }
      }
      const pending = await listPending(owner);
      if (!cancelled && pending.length) {
        const urls: Record<string, string> = {};
        for (const p of pending) {
          const url = URL.createObjectURL(p.blob);
          objectUrls.current.push(url);
          urls[p.slot] = url;
        }
        setPhotos((prev) => ({ ...prev, ...urls }));
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
    // load once per gift
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId]);

  useEffect(() => () => objectUrls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  // Autosave the draft (new gifts only).
  useEffect(() => {
    if (!ready || editId) return;
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        /* storage full: nothing to do */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [draft, ready, editId]);

  const validSlots = useMemo(() => new Set(["cover", ...draft.memories.map((m) => m.id)]), [draft.memories]);
  const livePhotos = useMemo(
    () => Object.fromEntries(Object.entries(photos).filter(([slot]) => validSlots.has(slot))),
    [photos, validSlots],
  );
  const photoCount = Object.keys(livePhotos).length;
  const usage = premiumUsage(draft, photoCount);
  const preview = useMemo(() => draftToPreview(draft, livePhotos), [draft, livePhotos]);

  async function onPhoto(slot: string, file: File) {
    setError(null);
    if (photoCount >= 10 && !photos[slot]) {
      setError("A gift can have up to 10 photos.");
      return;
    }
    setBusySlot(slot);
    try {
      const blob = await compressImage(file);
      if (editId && premium) {
        const res = await fetch(`/api/gifts/${editId}/photos?slot=${encodeURIComponent(slot)}`, {
          method: "POST",
          headers: { "content-type": "image/jpeg", "x-edit-token": getToken(editId) ?? "" },
          body: blob,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message ?? "Couldn't upload that photo");
        setPhotos((p) => ({ ...p, [slot]: data.url }));
      } else {
        await putPending(owner, slot, blob);
        const url = URL.createObjectURL(blob);
        objectUrls.current.push(url);
        setPhotos((p) => ({ ...p, [slot]: url }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't add that photo");
    } finally {
      setBusySlot(null);
    }
  }

  async function onRemovePhoto(slot: string) {
    setPhotos((p) => {
      const next = { ...p };
      delete next[slot];
      return next;
    });
    if (editId && premium) {
      await fetch(`/api/gifts/${editId}/photos?slot=${encodeURIComponent(slot)}`, {
        method: "DELETE",
        headers: { "x-edit-token": getToken(editId) ?? "" },
      }).catch(() => {});
    } else {
      await removePending(owner, slot);
    }
  }

  function goToManage(id: string, token: string) {
    window.location.href = `/manage/${id}#k=${token}`;
  }

  async function save() {
    setError(null);
    if (!draft.to.trim() || !draft.from.trim()) {
      setNameError(true);
      document.getElementById("who")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setSaving(true);
    try {
      const body = JSON.stringify({ content: toContent(draft) });
      let id: string;
      let token: string;
      if (editId) {
        token = getToken(editId) ?? "";
        const res = await fetch(`/api/gifts/${editId}`, {
          method: "PUT",
          headers: { "content-type": "application/json", "x-edit-token": token },
          body,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message ?? "Couldn't save your changes");
        id = editId;
      } else {
        const res = await fetch("/api/gifts", { method: "POST", headers: { "content-type": "application/json" }, body });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message ?? "Couldn't create your gift");
        id = data.id;
        token = data.token;
        rememberGift({ id, token, to: draft.to.trim(), occasion: draft.occasion });
        await movePending("draft", id);
        window.localStorage.removeItem(DRAFT_KEY);
      }
      if (usage.length && !premium) {
        setUpgrade({ id, token, usage });
        return;
      }
      goToManage(id, token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function unlock() {
    if (!upgrade) return;
    setUpgradeBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-edit-token": upgrade.token },
        body: JSON.stringify({ id: upgrade.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 503) {
        setUpgradeNotice("Premium opens very soon. Your gift already works with the free features, and you can unlock it later from your gift's page.");
        return;
      }
      if (!res.ok || !data.url) throw new Error(data.message ?? "Couldn't open checkout");
      window.location.href = data.url;
    } catch (e) {
      setUpgradeNotice(e instanceof Error ? e.message : "Couldn't open checkout. You can try again from your gift's page.");
    } finally {
      setUpgradeBusy(false);
    }
  }

  const createLabel = editId ? "Save changes" : "Create my gift";

  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-36 lg:grid-cols-[minmax(0,1fr)_336px] lg:pb-20">
        <main className="max-w-xl">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-[clamp(2.2rem,6vw,3rem)] font-semibold leading-none">
                {editId ? "Edit your gift" : "Make a gift"}
              </h1>
              <p className="mt-3 text-[16px] text-ink/70">
                Only the names are required. Everything you leave empty is simply left out.
              </p>
            </div>
            {hasGifts && !editId && (
              <Link href="/my" className="shrink-0 text-[14px] font-semibold text-spruce underline underline-offset-4">
                My gifts
              </Link>
            )}
          </div>

          <div id="who" className="mt-6">
            <WhoSection draft={draft} update={update} nameError={nameError} />
          </div>
          <MessageSection draft={draft} update={update} />
          <MemoriesSection draft={draft} update={update} photos={livePhotos} onPhoto={onPhoto} onRemovePhoto={onRemovePhoto} busySlot={busySlot} />
          <ReasonsSection draft={draft} update={update} />
          <LetterSection draft={draft} update={update} />
          <CouponsSection draft={draft} update={update} />
          <ExtrasSection draft={draft} update={update} photos={livePhotos} onPhoto={onPhoto} onRemovePhoto={onRemovePhoto} busySlot={busySlot} />

          <div className="hidden border-t border-kraft/60 pt-8 lg:block">
            <SaveSummary usage={usage} premium={premium} priceLabel={priceLabel} />
            {error && <ErrorNote message={error} />}
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="mt-4 rounded-full bg-bow px-8 py-4 text-[17px] font-bold text-white shadow-lg hover:bg-bow-deep disabled:opacity-60"
            >
              {saving ? "Wrapping…" : createLabel}
            </button>
          </div>
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <PhonePreview gift={preview} />
          </div>
        </aside>
      </div>

      {/* mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-kraft/70 bg-tag/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        {error && <ErrorNote message={error} />}
        <SaveSummary usage={usage} premium={premium} priceLabel={priceLabel} compact />
        <div className="mt-2 flex gap-3">
          <button
            type="button"
            onClick={() => setMobilePreview(true)}
            className="flex-1 rounded-full border-2 border-spruce px-4 py-3.5 text-[16px] font-bold text-spruce"
          >
            Preview
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex-[1.4] rounded-full bg-bow px-4 py-3.5 text-[16px] font-bold text-white shadow-lg disabled:opacity-60"
          >
            {saving ? "Wrapping…" : createLabel}
          </button>
        </div>
      </div>

      {mobilePreview && (
        <div className="fixed inset-0 z-50 bg-ink lg:hidden" role="dialog" aria-modal="true" aria-label="Preview of your gift">
          <div className="h-dvh">
            <GiftExperience gift={preview} preview embedded />
          </div>
          <button
            type="button"
            onClick={() => setMobilePreview(false)}
            className="absolute left-3 top-[max(8px,env(safe-area-inset-top))] z-[60] rounded-full bg-black/45 px-4 py-2.5 text-[15px] font-bold text-white"
          >
            Close preview
          </button>
        </div>
      )}

      <UpgradeDialog
        open={!!upgrade}
        usage={upgrade?.usage ?? []}
        priceLabel={priceLabel}
        busy={upgradeBusy}
        notice={upgradeNotice}
        onUnlock={unlock}
        onSkip={() => upgrade && goToManage(upgrade.id, upgrade.token)}
      />
    </>
  );
}

function SaveSummary({ usage, premium, priceLabel, compact }: { usage: string[]; premium: boolean; priceLabel: string; compact?: boolean }) {
  if (!usage.length) {
    return compact ? null : <p className="text-[15px] text-ink/65">Free to send. You can add Premium extras later.</p>;
  }
  if (premium) return compact ? null : <p className="text-[15px] text-ink/65">Premium is unlocked for this gift.</p>;
  return (
    <p className={`${compact ? "text-[13px]" : "text-[15px]"} text-ink/70`}>
      Uses Premium for {usage.join(", ")}. You can unlock it for {priceLabel} after you create the gift.
    </p>
  );
}

function ErrorNote({ message }: { message: string }) {
  return (
    <p className="mb-2 rounded-xl bg-bow/10 px-3 py-2 text-[14px] font-semibold text-bow-deep" role="alert">
      {message}
    </p>
  );
}
