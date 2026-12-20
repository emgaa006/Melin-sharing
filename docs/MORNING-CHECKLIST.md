# Tinybow – morgen-tjekliste

Siden kører: https://tinybow.vercel.app (gratis gaver virker; Premium kan ikke købes endnu).

## 1. Tænd for betaling (det eneste der står mellem siden og penge)
1. Opret en Stripe-konto på stripe.com (gratis; Stripe tager kun gebyr når der sælges).
2. Stripe → Developers → API keys → kopier din **Secret key** (`sk_live_...`, eller `sk_test_...` til en prøve).
3. Vercel → projektet **tinybow** → Settings → Environment Variables → tilføj `STRIPE_SECRET_KEY` (Production).
4. Deployments → den nyeste → **Redeploy**. Derefter virker knappen "Unlock Premium" ($4.99 pr. gave).
5. Prøv et køb med test-nøglen og kortet 4242 4242 4242 4242, og skift så til live-nøglen.

## 2. Før du sælger: dine oplysninger (vises på /contact og /terms)
Tilføj som env vars i Vercel: `CONTACT_EMAIL`, `OWNER_NAME`, `OWNER_ADDRESS`, `OWNER_VAT` (CVR, hvis du har et). Redeploy.

## 3. Sikkerhed for pengepungen
Vercel → Settings → Billing → **Spend Management**: sæt et loft, så regningen aldrig kan overstige det, du vælger.

## 4. Få besøgende (gratis)
- Lav din egen gave til en du holder af, og del den. Optag skærmen mens den pakkes op → TikTok/Reels/Stories.
- Del linket i dine egne grupper og hos venner: "Sidste-øjebliks-julegave på 5 minutter".
- Datoer: 21.–24. dec (jul), 31. dec (nytår), 14. feb (Valentines).
- Ingen falske anmeldelser – vis rigtige reaktioner.

## Teknisk
- Selvtjek af lageret: `/api/health?key=...` (nøglen står i env var `HEALTH_KEY`). Slet `HEALTH_KEY` for at slå det fra.
- Koden ligger i Vercel-udrulningen og i denne mappe (branch `2026-12-20-tinybow`).
