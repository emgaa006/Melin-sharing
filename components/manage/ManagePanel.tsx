"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { startCheckout } from "@/lib/client/checkout";
import { forgetGift, getToken, rememberGift } from "@/lib/client/local-gifts";
import { clearPending, listPending, removePending } from "@/lib/client/pending-photos";
import type { OwnerGift } from "@/lib/gating";
import { OCCASIONS } from "@/lib/occasions";
import { QrCode } from "./QrCode";
import { ShareButtons } from "./ShareButtons";

type State =
  | { kind: "loading" }
  | { kind: "no-access" }
  | { kind: "gone" }
  | { kind: "error"; message: string }
  | { kind: "ready"; gift: OwnerGift; token: string };

interface Props {
  id: string;
  priceLabel: string;
}

const card = "rounded-3xl border-2 border-kraft/60 bg-white/75 p-6";

export function ManagePanel({ id, priceLabel }: Props) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [origin, setOrigin] = useState("");
  const [banner, setBanner] = useState<{ tone: "good" | "info"; text: string } | null>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [privateCopied, setPrivateCopied] = useState(false);

  const load = useCallback(async (token: string) => {
    const res = await fetch(`/api/gifts/${id}`, { headers: { "x-edit-token": token } });
    if (res.status === 404) return setState({ kind: "gone" });
    if (res.status === 403) return setState({ kind: "no-access" });
    if (!res.ok) return setState({ kind: "error", message: "Couldn't load your gift. Refresh to try again." });
    const { gift } = (await res.json()) as { gift: OwnerGift };
    rememberGift({ id, token, to: gift.to, occasion: gift.occasion });
    setState({ kind: "ready", gift, token });
    return gift;
  }, [id]);

  useEffect(() => {
    setOrigin(window.location.origin);
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const fromHash = hash.get("k");
    const token = fromHash ?? getToken(id);
    const search = new URLSearchParams(window.location.search);
    if (fromHash || search.size) window.history.replaceState(null, "", window.location.pathname);
    if (!token) {
      setState({ kind: "no-access" });
      return;
    }
    if (search.get("canceled")) setBanner({ tone: "info", text: "Checkout was canceled. Your gift still works with the free features." });
    if (search.get("payment") === "pending") {
      setBanner({ tone: "info", text: "Your payment is still being confirmed. Premium switches on by itself once it goes through." });
    }
    (async () => {
      const gift = await load(token);
      if (!gift) return;
      if (search.get("paid")) {
        setBanner({ tone: "good", text: gift.premium ? "Premium is unlocked. Thank you!" : "Thanks! We're confirming your payment." });
        if (gift.premium) {
          const pending = await listPending(id);
          if (pending.length) {
            setUploading({ done: 0, total: pending.length });
            for (let i = 0; i < pending.length; i++) {
              const p = pending[i];
              const res = await fetch(`/api/gifts/${id}/photos?slot=${encodeURIComponent(p.slot)}`, {
                method: "POST",
                headers: { "content-type": p.blob.type || "image/jpeg", "x-edit-token": token },
                body: p.blob,
              }).catch(() => null);
              if (res?.ok || res?.status === 400) await removePending(id, p.slot);
              setUploading({ done: i + 1, total: pending.length });
            }
            setUploading(null);
            await load(token);
          }
        }
      }
    })();
  }, [id, load]);

  if (state.kind === "loading") {
    return <p className="py-24 text-center text-ink/60">Opening your gift…</p>;
  }
  if (state.kind === "no-access") {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">This page is private</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-ink/70">
          Only the person who made this gift can manage it. Open this page from the browser you made it in, or from the private link you saved.
        </p>
        <p className="mt-3 text-[16px] text-ink/70">The gift itself still works for whoever it was sent to.</p>
        <Link href="/create" className="mt-8 inline-block rounded-full bg-bow px-6 py-3.5 font-bold text-white">
          Make a new gift
        </Link>
      </div>
    );
  }
  if (state.kind === "gone") {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">This gift was deleted</h1>
        <Link href="/create" className="mt-8 inline-block rounded-full bg-bow px-6 py-3.5 font-bold text-white">
          Make a new gift
        </Link>
      </div>
    );
  }
  if (state.kind === "error") {
    return <p className="py-24 text-center text-bow-deep">{state.message}</p>;
  }

  const { gift, token } = state;
  const occasion = OCCASIONS[gift.occasion];
  const giftUrl = `${origin}/g/${gift.id}`;
  const privateUrl = `${origin}/manage/${gift.id}#k=${token}`;

  async function unlock() {
    setCheckoutBusy(true);
    const r = await startCheckout(gift.id, token);
    if ("url" in r) window.location.href = r.url;
    else {
      setNotice(r.notice);
      setCheckoutBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete the gift for ${gift.to}? The link will stop working. This can't be undone.`)) return;
    const res = await fetch(`/api/gifts/${gift.id}`, { method: "DELETE", headers: { "x-edit-token": token } });
    if (res.ok || res.status === 404) {
      forgetGift(gift.id);
      await clearPending(gift.id);
      window.location.href = "/";
    } else {
      setNotice("Couldn't delete the gift. Please try again.");
    }
  }

  async function copyPrivate() {
    await navigator.clipboard.writeText(privateUrl).catch(() => {});
    setPrivateCopied(true);
    setTimeout(() => setPrivateCopied(false), 2200);
  }

  return (
    <div className="mx-auto max-w-2xl pb-20">
      {banner && (
        <p
          className={`mb-6 rounded-2xl px-5 py-3.5 text-[15px] font-semibold ${banner.tone === "good" ? "bg-spruce text-tag" : "bg-gold/25 text-ink"}`}
          role="status"
        >
          {banner.text}
        </p>
      )}
      {uploading && (
        <p className="mb-6 rounded-2xl bg-white px-5 py-3.5 text-[15px]" role="status">
          Adding your photos… {uploading.done} of {uploading.total}
        </p>
      )}

      <p className="text-4xl" aria-hidden="true">{occasion.emoji}</p>
      <h1 className="mt-3 font-display text-[clamp(2.1rem,6vw,3rem)] font-semibold leading-[1.05]">
        Your gift for {gift.to} is ready
      </h1>
      <p className="mt-3 text-[16px] text-ink/70">Send the link, or print the QR code and tuck it into a card.</p>

      <section className={`mt-8 ${card}`} aria-labelledby="send">
        <h2 id="send" className="font-display text-[22px] font-semibold">Send it</h2>
        <div className="mt-4">
          <ShareButtons url={giftUrl} to={gift.to} />
        </div>
      </section>

      <section className={`mt-5 ${card} grid items-center gap-6 sm:grid-cols-[auto_1fr]`} aria-labelledby="print">
        <QrCode url={giftUrl} fileName={`gift-for-${gift.to.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`} />
        <div>
          <h2 id="print" className="font-display text-[22px] font-semibold">Hand it over in person</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
            Print a little card with the QR code. They scan it with their phone camera and the gift opens.
          </p>
          <a
            href={`/g/${gift.id}/card`}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-block rounded-full border-2 border-spruce px-5 py-2.5 text-[15px] font-bold text-spruce hover:bg-spruce hover:text-tag"
          >
            Print a gift card
          </a>
        </div>
      </section>

      <section className={`mt-5 ${card}`} aria-labelledby="status">
        <h2 id="status" className="font-display text-[22px] font-semibold">Opened yet?</h2>
        {gift.premium ? (
          <p className="mt-2 text-[16px]">
            {gift.openedAt
              ? `${gift.to} opened it on ${new Date(gift.openedAt).toLocaleString(undefined, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}.`
              : `Not yet. Come back here to see when ${gift.to} opens it.`}
          </p>
        ) : (
          <p className="mt-2 text-[16px] text-ink/70">With Premium, this page shows when {gift.to} opens the gift.</p>
        )}
      </section>

      {gift.premium ? (
        <section className={`mt-5 ${card}`}>
          <h2 className="font-display text-[22px] font-semibold">Premium is unlocked</h2>
          <p className="mt-2 text-[15px] text-ink/70">Photos, the countdown and everything else are on. Add photos any time by editing the gift.</p>
        </section>
      ) : (
        <section className="mt-5 rounded-3xl bg-spruce p-6 text-tag" aria-labelledby="premium">
          <h2 id="premium" className="font-display text-[24px] font-semibold">Make it unforgettable</h2>
          <ul className="mt-4 grid gap-2 text-[15px] sm:grid-cols-2">
            {["Up to 10 photos", "A countdown to the moment you choose", "Up to 12 memories, lines and coupons", "See when they open it", "No Tinybow branding"].map((f) => (
              <li key={f} className="flex gap-2">
                <span className="text-gold" aria-hidden="true">✓</span>
                {f}
              </li>
            ))}
          </ul>
          {notice ? (
            <p className="mt-5 rounded-2xl bg-tag/15 px-4 py-3 text-[15px]" role="status">{notice}</p>
          ) : (
            <button
              type="button"
              onClick={unlock}
              disabled={checkoutBusy}
              className="mt-6 w-full rounded-full bg-gold px-6 py-4 text-[17px] font-bold text-ink shadow-lg disabled:opacity-60 sm:w-auto"
            >
              {checkoutBusy ? "Opening checkout…" : `Unlock Premium for ${priceLabel}`}
            </button>
          )}
          <p className="mt-3 text-[13px] text-tag/75">One payment for this gift. Not happy? Full refund within 14 days.</p>
        </section>
      )}

      <section className={`mt-5 ${card}`} aria-labelledby="private">
        <h2 id="private" className="font-display text-[22px] font-semibold">Save your private link</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink/70">
          This browser remembers the gift. To change it from another phone or computer, you&apos;ll need this link. Keep it to yourself.
        </p>
        <button type="button" onClick={copyPrivate} className="mt-4 rounded-full border-2 border-kraft/80 bg-white px-5 py-2.5 text-[15px] font-semibold">
          {privateCopied ? "Copied" : "Copy private link"}
        </button>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`/g/${gift.id}`} target="_blank" rel="noopener" className="rounded-full bg-ink px-5 py-3 text-[15px] font-bold text-tag">
          Open it like {gift.to} will
        </a>
        <Link href={`/create?edit=${gift.id}`} className="rounded-full border-2 border-ink/20 px-5 py-3 text-[15px] font-bold">
          Edit
        </Link>
        <button type="button" onClick={remove} className="rounded-full px-5 py-3 text-[15px] font-semibold text-bow-deep underline underline-offset-4">
          Delete gift
        </button>
      </div>
    </div>
  );
}
