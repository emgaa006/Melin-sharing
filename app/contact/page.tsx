import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/PageShell";
import { ownerDetails } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "How to reach the people behind Tinybow." };

export default function ContactPage() {
  const o = ownerDetails();
  return (
    <PageShell>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.2rem)] font-semibold leading-tight text-ink">Contact</h1>
      <Prose>
        {o.email ? (
          <p>
            Questions, refunds or anything else: <a href={`mailto:${o.email}`}>{o.email}</a>. We usually answer within a day.
          </p>
        ) : (
          <p>Our contact address is being set up and will appear here shortly.</p>
        )}
        <h2>Who runs Tinybow</h2>
        {o.name || o.address || o.vat ? (
          <p>
            {o.name && <>{o.name}<br /></>}
            {o.address && <>{o.address}<br /></>}
            {o.vat && <>VAT / CVR: {o.vat}</>}
          </p>
        ) : (
          <p>The operator&apos;s details will be listed here.</p>
        )}
        <h2>Report a gift</h2>
        <p>
          If a gift you received is abusive or spam, use &quot;Report this gift&quot; at the end of it{o.email ? ", or email us" : ""}. We review every report.
        </p>
      </Prose>
    </PageShell>
  );
}
