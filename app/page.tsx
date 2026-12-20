import Link from "next/link";
import QRCode from "qrcode";
import { Logo } from "@/components/brand/Logo";
import { HeroGift } from "@/components/landing/HeroGift";
import { Faq, HowItWorks, Inside, Occasions, Pricing } from "@/components/landing/Sections";
import { SiteFooter } from "@/components/SiteFooter";
import { seasonalNudge } from "@/lib/season";
import { priceConfig, siteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function Home() {
  const nudge = seasonalNudge(new Date());
  const qrSvg = await QRCode.toString(`${siteUrl()}/g/demo`, {
    type: "svg",
    margin: 0,
    color: { dark: "#231d17", light: "#ffffff" },
  });

  return (
    <>
      <section className="relative overflow-hidden bg-spruce text-tag" style={{ background: "radial-gradient(120% 90% at 70% 10%, #143d2b 0%, #0d2a1e 70%)" }}>
        <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Logo tone="light" />
          <Link href="/create" className="rounded-full bg-tag/10 px-4 py-2 text-[15px] font-semibold text-tag hover:bg-tag/20">
            Make a gift
          </Link>
        </header>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-4 px-5 pb-16 pt-4 lg:grid-cols-[1.15fr_1fr] lg:pb-24 lg:pt-10">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-tag/10 px-3.5 py-1.5 text-[14px] font-medium text-tag/90">
              <span className="h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
              {nudge.text}
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.7rem,7.2vw,5.1rem)] font-semibold leading-[0.98] tracking-[-0.01em] text-balance">
              A last-minute gift that doesn&apos;t feel last-minute
            </h1>
            <p className="mt-6 max-w-[38ch] text-[18px] leading-relaxed text-tag/80">
              Memories, a letter and a little coupon book, wrapped up as a present they unwrap on their phone. Ready in about three minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/create?occasion=${nudge.occasion}`} className="rounded-full bg-gold px-7 py-4 text-[17px] font-bold text-ink shadow-lg hover:brightness-105">
                Make a gift, free
              </Link>
              <Link href="/g/demo" className="rounded-full border-2 border-tag/30 px-7 py-4 text-[17px] font-bold text-tag hover:border-tag/60">
                Open the example
              </Link>
            </div>
            <p className="mt-5 text-[14px] text-tag/60">No sign-up. Works on any phone.</p>
          </div>
          <div className="flex justify-center pt-6 lg:pt-0">
            <HeroGift />
          </div>
        </div>
      </section>

      <HowItWorks qrSvg={qrSvg} />
      <Inside />
      <Occasions />
      <Pricing priceLabel={priceConfig().label} />
      <Faq />

      <section className="bg-spruce text-tag" aria-label="Get started">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-16 md:flex-row md:items-center md:justify-between">
          <p className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-semibold leading-tight">{nudge.text}</p>
          <Link href={`/create?occasion=${nudge.occasion}`} className="shrink-0 rounded-full bg-gold px-7 py-4 text-[17px] font-bold text-ink shadow-lg">
            Make a gift, free
          </Link>
        </div>
      </section>
      <SiteFooter />
    </>
  );
}
