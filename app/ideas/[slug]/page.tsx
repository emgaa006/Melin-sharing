import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell, Prose } from "@/components/PageShell";
import { SEO_PAGES, seoPage } from "@/lib/seo-pages";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEO_PAGES.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = seoPage((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/ideas/${page.slug}` },
    openGraph: { title: page.title, description: page.description, type: "article" },
  };
}

export default async function IdeaPage({ params }: Props) {
  const page = seoPage((await params).slug);
  if (!page) notFound();
  return (
    <PageShell>
      <article>
        <h1 className="max-w-[20ch] font-display text-[clamp(2.3rem,6vw,3.4rem)] font-semibold leading-[1.04] text-ink text-balance">
          {page.title}
        </h1>
        <Prose>
          <p className="text-[19px] text-ink/80">{page.intro}</p>
          {page.blocks.map((b, i) => (
            <section key={i}>
              {b.heading && <h2>{b.heading}</h2>}
              {b.paragraphs?.map((t) => <p key={t}>{t}</p>)}
              {b.list && (
                <ul>
                  {b.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </Prose>
        <div className="mt-12 rounded-3xl bg-spruce p-7 text-tag">
          <p className="font-display text-[26px] font-semibold leading-tight">Ready in about three minutes</p>
          <p className="mt-2 text-[16px] text-tag/80">Free to make and send. No sign-up.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={`/create?occasion=${page.occasion}`} className="rounded-full bg-gold px-6 py-3.5 font-bold text-ink">
              {page.cta}
            </Link>
            <Link href="/g/demo" className="rounded-full border-2 border-tag/30 px-6 py-3.5 font-bold">
              See an example
            </Link>
          </div>
        </div>
      </article>
    </PageShell>
  );
}
