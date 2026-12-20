# Tinybow – morgen-tjekliste

**Status:** siden kører på https://tinybow.vercel.app. Alle kan lave og sende gratis gaver. Det er testet på den rigtige server, at det virker at gemme gaver. **Premium (4,99 $ pr. gave) kan ikke købes endnu**: det kræver din Stripe-nøgle (punkt 1). Der er tjent 0 kr. indtil videre.

Vercel-projekt: **tinybow** i teamet *Melin corporate*. Lager: den private Blob-store *tinybow-gifts* i Frankfurt.

---

## 1. Tænd for betaling (15 min) – det eneste der står mellem siden og penge

1. Opret en konto på **stripe.com**. Det er gratis at oprette. Stripe tager kun et lille gebyr pr. salg og intet månedligt gebyr.
2. Slå **test mode** til (eller vælg en sandbox). Så koster det ingenting at prøve.
3. **Nøgle med kun de rettigheder siden behøver:** Stripe → **Developers → API keys → Create secret key**, og vælg begrænsede rettigheder (restricted). Kald nøglen *Tinybow*, og giv den **Checkout Sessions: Write**, **Products: Write** og **Prices: Write**. Alt andet skal stå på *None*. Kopier nøglen. Den begynder med `rk_test_`.
4. **Webhook (påkrævet):** Stripe → **Developers → Webhooks → Add endpoint** (eller *Add destination*):
   - URL: `https://tinybow.vercel.app/api/stripe/webhook`
   - Hændelser: `checkout.session.completed` og `checkout.session.async_payment_succeeded`

   Kopier *Signing secret*, der begynder med `whsec_`. Webhooken låser Premium op, også hvis køberen lukker fanen, før de kommer tilbage fra Stripe.
5. **Vercel** → projektet **tinybow** → **Settings → Environment Variables**. Opret:
   - `STRIPE_SECRET_KEY` med nøglen fra trin 3
   - `STRIPE_WEBHOOK_SECRET` med værdien fra trin 4

   Vælg Production og Preview, og slå **Sensitive** til, så værdien ikke kan læses igen.
6. **Udgiv igen:** Vercel → **Deployments** → den øverste → **⋯ → Redeploy**. Eller bed Claude om det: Claude kan også køre selvtjekket (punkt 9), som viser, om Stripe godtager nøglen.
7. **Testkøb:** lav en gave på siden → *Unlock Premium* → betal med testkortet **4242 4242 4242 4242**, en vilkårlig fremtidig udløbsdato og en vilkårlig CVC. Du bør lande på din gaves side med Premium låst op.
8. **Gå live:**
   - Aktivér kontoen i Stripe: dine oplysninger, bankkonto, hjemmesiden `https://tinybow.vercel.app` og et kort navn på kontoudtoget som `TINYBOW`.
   - Slå test mode fra, og lav samme nøgle (`rk_live_`) og samme webhook i live.
   - Erstat de to værdier i Vercel, og udgiv igen.

### Gratis Premium-koder (godt til venner og influencere)
Rabatkoder er slået til i betalingen. Stripe → **Product catalog → Coupons** (eller søg på "Coupons"): lav en kupon på 100 %, og lav så en *Promotion code*, fx `JUL2026`. Med koden kan modtageren låse Premium op gratis.

---

## 2. Før du sælger: dine oplysninger (5 min)
Siderne /contact, /terms og /privacy viser dem. Tilføj i Vercel (Production), og tryk derefter **Redeploy**:

| Navn | Eksempel |
|---|---|
| `CONTACT_EMAIL` | den mail kunderne skal skrive til |
| `OWNER_NAME` | dit navn eller firmanavn |
| `OWNER_ADDRESS` | adresse (kræves af EU's regler for netbutikker) |
| `OWNER_VAT` | dit CVR-nummer, hvis du har et |

Du kan lægge alle variabler ind først (Stripe og dine oplysninger) og så nøjes med at trykke **Redeploy** én gang.

---

## 3. Vercel-abonnement
Teamet *Melin corporate* er allerede på **Pro** (ca. 20 $/md., som du betaler uanset dette projekt). Pro må bruges kommercielt; det gratis Hobby-abonnement må ikke. Projektet her koster **ikke noget ekstra** ved normal trafik.

## 4. Spend Management: et loft over regningen (2 min)
Vercel → teamets **Settings → Billing → Spend Management**: sæt et beløb, og vælg at få besked og at pause projekterne, hvis loftet nås. Så kan regningen aldrig løbe løbsk, heller ikke hvis en video går viralt.

## 5. Eget domæne (valgfrit, koster penge)
`tinybow.vercel.app` virker fint. Et eget domæne (fx `tinybow.gift` eller `gettinybow.com`) ser mere troværdigt ud og koster typisk 10–40 $ om året. Køb det kun, hvis du vil. Det kan tilføjes under **Settings → Domains**, og derefter sætter du `NEXT_PUBLIC_SITE_URL=https://ditdomæne` og trykker **Redeploy**.

## 6. Penge, moms og regler (ikke juridisk rådgivning)
- **CVR:** sælger du løbende, er det erhverv. En enkeltmandsvirksomhed oprettes gratis på virk.dk med MitID. Indtægten skal oplyses til Skat.
- **Moms:** under 50.000 kr. i omsætning på 12 måneder skal du ikke momsregistreres i Danmark. Salg af digitale ydelser til forbrugere i andre lande har egne regler: EU har en fælles grænse på 10.000 €, og fx Storbritannien har ingen grænse for udenlandske sælgere. Spørg en revisor, når salget tager fart. Stripe Tax eller en "merchant of record" som Paddle eller Lemon Squeezy kan håndtere moms for dig mod et gebyr pr. salg.
- **Fortrydelsesret og refusion:** vilkårene lover fuld refusion inden for 14 dage. Hold det løfte: refusion klares med ét klik i Stripe under *Payments → Refund*.
- **Reklame:** får en influencer en gratis kode, skal de skrive, at det er en gave eller reklame (#reklame / #gifted).

## 7. Pris
4,99 $ er sat via `PREMIUM_PRICE_CENTS=499` og `PREMIUM_CURRENCY=usd`. Vil du prøve fx 6,99 $, så ret værdien til `699` og tryk **Redeploy**. Det kræver ingen ny kode.

## 8. Se hvordan det går
- **Salg:** Stripe-dashboardet (appen findes også på mobilen).
- **Antal gaver:** Vercel → **Storage → tinybow-gifts → Browser**. Mappen `gifts/` har én fil pr. gave.
- **Fejl:** Vercel → projektet → **Logs**.
- **Besøgstal:** Vercel Web Analytics er *ikke* slået til, fordi det kan koste penge. Vil du have det, så tjek prisen under **Analytics → Enable**. Koden er klar.

## 9. Teknik
- **Selvtjek af lager og betaling:** `https://tinybow.vercel.app/api/health?key=…` gemmer og sletter en testfil. Er Stripe sat op, opretter den også en betaling, som ikke hører til nogen gave, og annullerer den med det samme. Under `payments` viser den, om Stripe godtog den (`checkout`), om webhooken er sat (`webhook`), test eller live (`mode`) og Stripes forklaring ved fejl. Nøglen ligger skjult i env var `HEALTH_KEY`, og en skjult værdi kan ikke læses igen. Vil du bruge selvtjekket, så sæt `HEALTH_KEY` til en ny hemmelig tekst på mindst 16 tegn, og tryk Redeploy. Slet variablen for at slå selvtjekket helt fra.
- **Slet en anmeldt gave:** sæt `ADMIN_TOKEN` (mindst 16 tegn), og send `DELETE /api/gifts/<id>` med headeren `x-admin-token`. Anmeldelser gemmes under `reports/` i Blob-lageret.
- **Koden** ligger offentligt på GitHub: https://github.com/emgaa006/Melin-sharing (branch `main`). Vil du have, at hver ændring på `main` udgives automatisk, så forbind repoet i Vercel: projektet → **Settings → Git → Connect Git Repository**.
- **Markedsføring:** se `docs/LAUNCH-KIT.md`.
