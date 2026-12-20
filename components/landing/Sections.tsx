import Link from "next/link";
import { CouponsCard } from "@/components/experience/cards/CouponsCard";
import { CoverCard } from "@/components/experience/cards/CoverCard";
import { LetterCard } from "@/components/experience/cards/LetterCard";
import { MemoryCard } from "@/components/experience/cards/MemoryCard";
import { DEMO_GIFT } from "@/lib/demo-gift";
import { publicView } from "@/lib/gating";
import { LIMITS } from "@/lib/gift-schema";
import { OCCASION_IDS, OCCASIONS } from "@/lib/occasions";
import { OgGiftBox } from "@/lib/og";

const demo = publicView(DEMO_GIFT);
const christmas = OCCASIONS.christmas.palette;

export function HowItWorks({ qrSvg }: { qrSvg: string }) {
  return (
    <section className="kraft" aria-labelledby="how">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <h2 id="how" className="max-w-xl font-display text-[clamp(2.1rem,5vw,3.2rem)] font-semibold leading-[1.02] text-ink">
          Three minutes, from blank tag to bow
        </h2>
        <ol className="mt-14 grid gap-14 md:grid-cols-3 md:gap-10">
          <li>
            <div className="flex h-44 items-center justify-center">
              <div className="gift-tag grain relative w-60 -rotate-6 py-4 pl-[19%] pr-5 shadow-[0_14px_28px_rgba(60,40,10,.25)]" style={{ background: "#f3e2bd" }}>
                <span className="absolute left-[7%] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-kraft shadow-[inset_0_2px_3px_rgba(0,0,0,.3)]" />
                <p className="font-pen text-[30px] leading-[1.1] text-[#3b2c1a]">To: Anna</p>
                <p className="font-pen text-[30px] leading-[1.1] text-[#3b2c1a]">From: Emil</p>
              </div>
            </div>
            <h3 className="mt-6 font-display text-[22px] font-semibold text-ink">1. Write the tag</h3>
            <p className="mt-2 max-w-[34ch] text-[16px] leading-relaxed text-ink/75">
              Their name, yours, and the occasion: Christmas, New Year, a birthday, love, a thank-you.
            </p>
          </li>
          <li>
            <div className="flex h-44 items-center justify-center">
              <div
                className="ticket flex h-[92px] w-72 rotate-3 rounded-lg bg-tag text-ink shadow-[0_14px_28px_rgba(60,40,10,.25)]"
                style={{ ["--stub" as string]: "84px" }}
              >
                <div className="flex flex-1 items-center gap-3 pl-4">
                  <span className="text-3xl" aria-hidden="true">🥞</span>
                  <span className="font-display text-[18px] font-semibold leading-tight">Breakfast in bed</span>
                </div>
                <div className="flex w-[84px] items-center justify-center border-l-2 border-dashed border-ink/20">
                  <span className="rounded-full bg-gold px-3 py-1.5 text-[13px] font-bold">Redeem</span>
                </div>
              </div>
            </div>
            <h3 className="mt-6 font-display text-[22px] font-semibold text-ink">2. Fill it with you</h3>
            <p className="mt-2 max-w-[34ch] text-[16px] leading-relaxed text-ink/75">
              Memories, the little things you love about them, a letter, and coupons they can redeem. Suggestions help if you&apos;re stuck.
            </p>
          </li>
          <li>
            <div className="flex h-44 items-center justify-center">
              <div className="flex w-44 -rotate-3 flex-col items-center rounded-md bg-white px-4 pb-3 pt-4 shadow-[0_14px_28px_rgba(60,40,10,.25)]">
                <div className="h-24 w-24" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                <p className="mt-2 font-pen text-[20px] leading-none text-ink">scan me</p>
              </div>
            </div>
            <h3 className="mt-6 font-display text-[22px] font-semibold text-ink">3. Send it, or print it</h3>
            <p className="mt-2 max-w-[34ch] text-[16px] leading-relaxed text-ink/75">
              Share the link anywhere, or print a little card with a QR code for under the tree. They tap the bow, and it opens.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}

function Screen({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <figure className="w-[250px] shrink-0 snap-center">
      <div
        inert
        className="relative h-[440px] overflow-hidden rounded-[34px] border-[7px] border-ink shadow-[0_20px_40px_rgba(40,25,10,.3)]"
        style={{ background: `radial-gradient(120% 85% at 50% 0%, ${christmas.bg2} 0%, ${christmas.bg} 72%)`, color: christmas.ink }}
      >
        <div className="absolute left-1/2 top-1/2 w-[340px] -translate-x-1/2 -translate-y-1/2 scale-[0.68] px-5">{children}</div>
      </div>
      <figcaption className="mt-3 text-center text-[15px] font-semibold text-ink/75">{label}</figcaption>
    </figure>
  );
}

export function Inside() {
  return (
    <section className="bg-tag" aria-labelledby="inside">
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-20 md:pt-24">
        <h2 id="inside" className="max-w-2xl font-display text-[clamp(2.1rem,5vw,3.2rem)] font-semibold leading-[1.02] text-ink">
          What they find inside
        </h2>
        <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink/70">
          A little story they tap through, page by page, with a music box playing. Here&apos;s the example gift from Leo to Maya.
        </p>
      </div>
      <div className="mx-auto flex max-w-6xl snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-20 pt-6 md:justify-between md:overflow-visible">
        <Screen label="A first page in your words">
          <CoverCard gift={demo} palette={christmas} />
        </Screen>
        <Screen label="Memories you share">
          <MemoryCard memory={demo.memories[0]} number={1} total={3} palette={christmas} />
        </Screen>
        <Screen label="A letter, sealed by you">
          <LetterCard letter={demo.letter.split("\n\n").slice(0, 2).join("\n\n")} signoff={demo.signoff} from={demo.from} palette={christmas} />
        </Screen>
        <Screen label="Coupons they can redeem">
          <CouponsCard giftId="landing" coupons={demo.coupons.slice(0, 3)} from={demo.from} palette={christmas} />
        </Screen>
      </div>
    </section>
  );
}

export function Occasions() {
  return (
    <section className="bg-tag" aria-labelledby="occasions">
      <div className="mx-auto max-w-6xl px-5 pb-20 md:pb-24">
        <h2 id="occasions" className="font-display text-[clamp(2.1rem,5vw,3.2rem)] font-semibold leading-[1.02] text-ink">
          For whoever, whenever
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3">
          {OCCASION_IDS.map((id) => {
            const o = OCCASIONS[id];
            return (
              <li key={id}>
                <Link
                  href={`/create?occasion=${id}`}
                  className="group flex h-full flex-col rounded-3xl p-5 transition-transform hover:-translate-y-1"
                  style={{ background: `linear-gradient(160deg, ${o.palette.bg2}, ${o.palette.bg})`, color: o.palette.ink }}
                >
                  <span className="mx-auto block w-24 transition-transform group-hover:-rotate-3 md:w-28">
                    <OgGiftBox palette={o.palette} size={110} />
                  </span>
                  <span className="mt-3 font-display text-[21px] font-semibold">{o.label}</span>
                  <span className="mt-1 text-[14px] leading-snug opacity-80">{o.blurb}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Pricing({ priceLabel }: { priceLabel: string }) {
  const free = [
    "Every occasion, color and melody",
    `Up to ${LIMITS.free.memories} memories, ${LIMITS.free.reasons} lines and ${LIMITS.free.coupons} coupons`,
    "A letter and your song",
    "Link, QR code and printable card",
  ];
  const premium = [
    "Up to 10 photos",
    "A countdown: it stays wrapped until the moment you choose",
    `Up to ${LIMITS.premium.memories} memories, lines and coupons`,
    "See when they open it",
    "No Tinybow branding",
  ];
  return (
    <section className="kraft" aria-labelledby="pricing">
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        <h2 id="pricing" className="font-display text-[clamp(2.1rem,5vw,3.2rem)] font-semibold leading-[1.02] text-ink">
          Free to give. Extras if you want them.
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl bg-tag p-7 text-ink shadow-[0_12px_30px_rgba(60,40,10,.15)]">
            <p className="font-display text-[24px] font-semibold">Free</p>
            <p className="mt-1 text-[15px] text-ink/65">Everything you need for a lovely gift.</p>
            <ul className="mt-5 space-y-2.5 text-[16px]">
              {free.map((f) => (
                <li key={f} className="flex gap-2.5"><span className="text-spruce" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <Link href="/create" className="mt-7 inline-block rounded-full border-2 border-spruce px-6 py-3 font-bold text-spruce hover:bg-spruce hover:text-tag">
              Make a free gift
            </Link>
          </div>
          <div className="rounded-3xl bg-spruce p-7 text-tag shadow-[0_12px_30px_rgba(10,40,30,.3)]">
            <p className="font-display text-[24px] font-semibold">Premium</p>
            <p className="mt-1 text-[15px] text-tag/75">{priceLabel}, once, for one gift. Add it after you&apos;ve made it.</p>
            <ul className="mt-5 space-y-2.5 text-[16px]">
              {premium.map((f) => (
                <li key={f} className="flex gap-2.5"><span className="text-gold" aria-hidden="true">✓</span>{f}</li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] text-tag/70">Not happy? Full refund within 14 days, no questions asked.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQ: [string, React.ReactNode][] = [
  ["How do they open it?", "They tap the link (or scan the QR card) and it opens in their phone's browser. No app, no account."],
  ["Is it really free?", "Yes. Make and send as many free gifts as you like. Premium is optional, and only for the gift you choose to upgrade."],
  ["Can I make it open exactly on Christmas Eve?", "With Premium you can pick a date and time. Until then they see the wrapped present and a countdown."],
  ["Who can see my gift?", "Only people who have the link. Gifts are never listed or shown in search engines, and you can delete yours at any time."],
  ["Can I change it after sending?", "Yes. Open your gift's page in the same browser (or use your private link) and edit it. The link stays the same."],
  [
    "What do you keep about me?",
    <>
      Only what you write into the gift, the photos you add, and when it was first opened. No account, no tracking cookies. Details are in the{" "}
      <Link href="/privacy" className="underline underline-offset-2">privacy notice</Link>.
    </>,
  ],
];

export function Faq() {
  return (
    <section className="bg-tag" aria-labelledby="faq">
      <div className="mx-auto max-w-3xl px-5 py-20 md:py-24">
        <h2 id="faq" className="font-display text-[clamp(2.1rem,5vw,3.2rem)] font-semibold leading-[1.02] text-ink">Questions</h2>
        <div className="mt-8 divide-y-2 divide-kraft/50 border-y-2 border-kraft/50">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[20px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-2xl text-ink/40 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-3 max-w-[60ch] text-[16px] leading-relaxed text-ink/75">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
