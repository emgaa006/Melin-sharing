import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/PageShell";
import { ownerDetails, priceConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Terms", description: "The rules for using Tinybow and buying Premium." };

export default function TermsPage() {
  const o = ownerDetails();
  const price = priceConfig().label;
  return (
    <PageShell>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.2rem)] font-semibold leading-tight text-ink">Terms</h1>
      <p className="mt-2 text-[15px] text-ink/60">Last updated December 20, 2026</p>
      <Prose>
        <p>
          Tinybow lets you make a personal digital gift and share it with a link. By using it you agree to these terms. The
          service is run by {o.name || "the operator listed on the contact page"}.
        </p>
        <h2>Your gift, your words</h2>
        <p>
          You keep ownership of everything you write and upload. You give us permission to store it and show it to people who
          have the link, only to run the service. You&apos;re responsible for what you put in a gift.
        </p>
        <h2>Not allowed</h2>
        <ul>
          <li>Harassment, threats, hate, or content meant to hurt someone.</li>
          <li>Sexual content involving minors, or anything illegal.</li>
          <li>Pretending to be someone else, spam, phishing or harmful links.</li>
          <li>Photos you don&apos;t have the right to share.</li>
        </ul>
        <p>We may remove gifts that break these rules, without a refund.</p>
        <h2>Premium</h2>
        <p>
          Premium costs {price} for one gift, paid once through Stripe. It switches on right after payment. If you&apos;re not
          happy, ask for a refund within 14 days and you&apos;ll get your money back in full. Payment details are handled by
          Stripe under its own terms.
        </p>
        <h2>Keeping gifts available</h2>
        <p>
          We work to keep every gift available, but the service is provided as it is, and we can&apos;t promise it will never
          be interrupted. Gifts that haven&apos;t been opened or edited for 12 months may be deleted.
        </p>
        <h2>Liability</h2>
        <p>
          As far as the law allows, our total liability to you is limited to what you paid us in the last 12 months. Nothing in
          these terms limits rights you have as a consumer under the law of your country.
        </p>
        <h2>Changes and contact</h2>
        <p>
          We may update these terms; the date above shows the latest version. These terms are governed by the laws of the
          country where the operator is established. Questions? See the <Link href="/contact">contact page</Link>.
        </p>
      </Prose>
    </PageShell>
  );
}
