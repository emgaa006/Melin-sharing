# Tinybow: last-minute digital gift maker (design)

Date: 2026-12-20 · Status: approved by the owner ("Picks, deploy live")

## Intent and why

The owner asked for "something extraordinary" (an app or website) that can make money, with $2,000
as the goal. They picked my proposal: a **last-minute digital gift maker**, in **English**, deployed
**live** to their Vercel team (Melin corporate).

Why now: it is Dec 20. Christmas Eve is in 4 days and New Year's Eve in 11. Valentine's Day (Feb 14)
is the category's biggest moment. The category has paying demand already: QLovy, LovePanda (from
$4.90), Etsy love-letter websites ($8–60), Fiverr custom pages, LoveYuu (self-reported $30K+ from
TikTok), and a Valentine's app reporting 4,000 orders in one week from organic TikTok.

## Goals

- Anyone can make a beautiful, personal gift on their phone in about 3 minutes, with no account,
  and send it as a short link or a QR code (QR printable on a card).
- The recipient experience is the "wow": tap a wrapped present to unwrap it, then snow/confetti,
  a tap-through story, a coupon book they can redeem, a letter, and a finale.
- Every gift recruits new makers: the end card says "Make one for someone".
- Money: a **Premium upgrade, $4.99 per gift**, via Stripe Checkout. It turns on when the owner adds
  one secret (their Stripe key) to Vercel.
- Live by morning, with a launch kit (posts, video scripts) and a 10-minute payments checklist.

## Non-goals (v1)

Accounts or login, AI writing, sending emails, multiple languages, native apps, ads.

## Anti-goals

- Taking money without reliably unlocking what was paid for.
- Storing more personal data than needed; tracking cookies.
- Fake reviews or testimonials, spam, imitating other brands (e.g. no "Wrapped" look or name).
- Spending the owner's money overnight (no domain purchase, no paid add-ons).

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Static site, all gift data inside the link | Cheapest and private, but links are huge, QR codes become unscannable, no photos, payments can't be verified |
| **B (chosen)** | **Next.js on Vercel + private Vercel Blob storage + Stripe Checkout sessions made on the server** | Short links and clean QR codes, photos, real payment verification; everything is native to the owner's Vercel; only one secret to add |
| C | Next.js + Supabase (Postgres + Storage) | A real database, but a second vendor, awkward secret handling, free projects pause; more than v1 needs |

## Product

**Free:** every occasion theme (Christmas, New Year, Birthday, Love, Thank you, Friendship), up to
3 memories, 5 "things I love about you", 3 coupons, a letter, a song link, a music-box melody,
link + QR + printable card, a small "Made with Tinybow" end card.

**Premium ($4.99 once, per gift):** up to 10 photos, up to 12 of each list, a timed reveal
(countdown until e.g. Dec 24 18:00), "opened" status on the maker's page, no Tinybow branding.

Rules:
- Gating happens when the gift is shown: everything the maker writes is saved, but premium-only
  content only appears once the gift is paid. The maker never loses what they wrote.
- Photos are uploaded only after payment. Before that they wait in the maker's browser
  (IndexedDB), so a Stripe redirect doesn't lose them.
- Refunds within 14 days, no questions asked (stated next to the buy button and in the terms).

## Architecture

- Next.js (App Router, TypeScript), Tailwind CSS v4, `motion` for animation, a hand-written canvas
  particle engine (snow, confetti, fireworks, hearts, sparkles), Web Audio music box playing
  public-domain melodies.
- Storage behind one small interface: private Vercel Blob in production, local files in
  development. `gifts/{id}.json`, `photos/{id}/{n}.jpg`. Photos are served through `/api/photo`,
  which checks that the gift is premium.
- Each gift gets a random edit token; only its SHA-256 hash is stored. The maker's browser keeps
  the token; the maker's page link carries it in the `#` part (never sent to servers or Stripe).
- Stripe: `POST /api/checkout` creates a Checkout Session (price from env, `client_reference_id` =
  gift id); `/api/checkout/confirm` verifies the session is paid and marks the gift premium; an
  optional webhook does the same as a backup. Without `STRIPE_SECRET_KEY`, checkout answers 503 and
  the page says payments open soon.
- Per-gift social preview images show only the names ("A gift for Anna").
- Vercel Web Analytics (no cookies). Privacy, terms and contact pages; the owner's details come
  from environment variables (nothing personal is hard-coded).

## Left to the builder (my calls)

Visual design, all copy, melody arrangements (public domain only), suggestion lists, the example
gift, SEO pages, the launch kit.
