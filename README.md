# Tinybow

A last-minute digital gift maker. In five minutes you put together a small gift: memories, reasons, a coupon book, a letter and a song. The person you send it to unwraps it on their phone, with a music box and confetti.

**Live:** https://tinybow.vercel.app · **Example gift:** https://tinybow.vercel.app/g/demo

| | Free | Premium ($4.99 per gift, one-time) |
|---|---|---|
| Memories / reasons / coupons | 3 / 5 / 3 | 12 / 12 / 12 |
| Photos | none | up to 10 |
| Letter, song link, music box, printable QR card | ✓ | ✓ |
| Countdown until a chosen time | | ✓ |
| "Opened" status for the maker | | ✓ |
| "Made with Tinybow" line | shown | hidden |

There are no accounts. Making a gift returns a private edit link: the token travels in the `#k=` fragment, which browsers never send to servers, and stays in that browser's "My gifts" list.

## Stack
Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · motion · zod · private Vercel Blob · Stripe Checkout · vitest.

## Run it locally
```bash
npm install
```
```bash
npm run dev
```
Then open http://localhost:3000. Gifts are saved as files in `.data/`.
```bash
npm test
```
```bash
npm run build
```
The build first copies the two fonts used by the social images into `assets/` (`scripts/copy-fonts.mjs`).

With no environment variables the whole site works. Gifts go to `.data/`, and Premium shows "opening soon".

## Environment variables
| Name | When | What it does |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | on Vercel | Set automatically when the private Blob store is connected. On Vercel without it, storage refuses to start. |
| `STRIPE_SECRET_KEY` | to sell | Turns on Premium checkout. Use a restricted key (`rk_…`) with Checkout Sessions, Products and Prices set to Write. Without it `/api/checkout` answers 503 `payments_disabled`. |
| `STRIPE_WEBHOOK_SECRET` | to sell | Required: unlocks Premium even if the buyer never returns from Stripe. Endpoint `/api/stripe/webhook`, events `checkout.session.completed` and `checkout.session.async_payment_succeeded`. |
| `PREMIUM_PRICE_CENTS` | optional | Price in the currency's smallest unit (50–100000). Default `499`. |
| `PREMIUM_CURRENCY` | optional | Three-letter currency code. Default `usd`. |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical origin, for example a custom domain. Otherwise the request origin or the Vercel production URL is used. |
| `CONTACT_EMAIL`, `OWNER_NAME`, `OWNER_ADDRESS`, `OWNER_VAT` | before selling | Shown on `/contact`, `/terms` and `/privacy`. |
| `ADMIN_TOKEN` | optional | At least 16 characters. `DELETE /api/gifts/<id>` with header `x-admin-token` removes any gift and its photos. |
| `HEALTH_KEY` | optional | At least 16 characters. `GET /api/health?key=…` creates, overwrites, reads and deletes one file in the store, and, when Stripe is configured, creates the buyer's Checkout Session for no gift and expires it at once; it reports each step. 404 without the key. |

## How it works
- **Validation:** `lib/gift-schema.ts` checks and cleans everything a maker sends. It enforces length limits, strips control and bidi characters, and only accepts song links from an allowlist of music services over https.
- **What recipients see:** `lib/gating.ts` builds the public view from a whitelist of fields. Free gifts are trimmed to the free limits at render time, so upgrading instantly reveals everything already written.
- **Storage:** `lib/gifts-repo.ts` keeps each gift as `gifts/<id>.json` and each photo as `photos/<id>/<slot>-<random>.<ext>`. `lib/storage.ts` switches between a private Vercel Blob store in production and files on disk locally. JSON reads bypass the CDN cache, so edits show at once.
- **Edit tokens:** random 32-character strings. Only their SHA-256 hash is stored, and comparison is constant-time.
- **Payments:** `lib/payments.ts` creates a Checkout Session with inline price data and promotion codes enabled. On return, `/api/checkout/confirm` asks Stripe for the session instead of trusting the URL, then marks the gift Premium. The webhook does the same, and both are idempotent. Photos chosen before paying wait in the browser (IndexedDB) and upload after payment.
- **Recipient experience:** `components/experience/` holds the SVG gift box, a canvas particle engine (snow, confetti, fireworks, hearts, sparkles), a Web Audio music box that synthesizes public-domain melodies (no audio files) and swipeable story cards.
- **Reports:** `POST /api/report` stores the reason under `reports/<id>/` and counts it on the gift. Gift pages are `noindex` and disallowed in `robots.txt`.
- **Rate limits:** a best-effort in-memory limiter on creating gifts, opening gifts, reporting and checkout.

## Deploying
The project lives on Vercel and builds with `npm run build`. Functions run in fra1, next to the Blob store. Production is public; preview deployments are behind Vercel Authentication. Adding or changing an environment variable needs a redeploy. To deploy on every push to `main`, connect this repository to the Vercel project under Settings → Git.

## Known limitations
- A Premium countdown keeps the gift wrapped in the interface only. The text is already in the page source before the reveal time.
- Gift updates are read-modify-write on one file. An open, a payment and an edit landing in the same instant can overwrite each other. Revisiting the Stripe return link re-applies Premium.
- Editing and photo uploads have no per-IP limit; they need the edit token.
- The analytics script answers 404 until Vercel Web Analytics is turned on for the project.
- The interface is English only.

## Docs
- `docs/MORNING-CHECKLIST.md`: turning on payments, owner details, spend limits, VAT notes (Danish).
- `docs/LAUNCH-KIT.md`: posts, video scripts and a launch calendar.
- `docs/superpowers/`: the design and the implementation plan.
