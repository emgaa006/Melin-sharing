import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/PageShell";
import { ownerDetails } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", description: "What Tinybow stores, why, and how to delete it." };

export default function PrivacyPage() {
  const o = ownerDetails();
  const who = o.name ? `${o.name}${o.address ? `, ${o.address}` : ""}` : "the operator of Tinybow";
  return (
    <PageShell>
      <h1 className="font-display text-[clamp(2.2rem,6vw,3.2rem)] font-semibold leading-tight text-ink">Privacy</h1>
      <p className="mt-2 text-[15px] text-ink/60">Last updated December 20, 2026</p>
      <Prose>
        <p>
          Tinybow is built to know as little about you as possible. There are no accounts and no tracking cookies. This notice
          explains what we do keep. The data controller is {who}
          {o.email ? (
            <>
              {" "}(<a href={`mailto:${o.email}`}>{o.email}</a>)
            </>
          ) : null}
          .
        </p>
        <h2>What we store</h2>
        <ul>
          <li>What you write into a gift: names, messages, memories, the letter, coupons and a song link.</li>
          <li>Photos you add (Premium gifts only).</li>
          <li>When the gift was first opened, so the maker can see it (shown on Premium gifts).</li>
          <li>For Premium: that the gift was paid for and the Stripe checkout reference. Card details go to Stripe, never to us.</li>
          <li>Reports sent with &quot;Report this gift&quot;.</li>
        </ul>
        <h2>What stays in your browser</h2>
        <p>
          Your browser keeps a private key for each gift you make (so you can edit it), your unfinished draft, photos waiting for
          Premium, and which coupons you redeemed. These stay on your device. The key is only sent to us when you edit or
          manage your own gift.
        </p>
        <h2>Who can see a gift</h2>
        <p>
          Anyone who has its link. Gift pages are not listed anywhere and are hidden from search engines. You can delete a
          gift at any time from its page; that removes its text and photos.
        </p>
        <h2>Services we use</h2>
        <ul>
          <li>Vercel, to host the site and store gifts and photos. Its servers keep short-lived technical logs (including IP addresses) for security.</li>
          <li>Vercel Web Analytics, which counts page visits in aggregate without cookies.</li>
          <li>Stripe, to take payments for Premium.</li>
        </ul>
        <h2>Why we may use it</h2>
        <p>
          To provide the gift you asked for (contract), and to keep the service safe and working, such as preventing abuse
          and counting visits (legitimate interest).
        </p>
        <h2>How long we keep it</h2>
        <p>Until you delete the gift. Gifts that haven&apos;t been opened or edited for 12 months may be deleted.</p>
        <h2>Your rights</h2>
        <p>
          You can ask to see, correct or delete data about you, or object to how it&apos;s used
          {o.email ? (
            <>
              {" "}by writing to <a href={`mailto:${o.email}`}>{o.email}</a>
            </>
          ) : (
            <>
              {" "}through the <Link href="/contact">contact page</Link>
            </>
          )}
          . You can also complain to your local data protection authority.
        </p>
        <p>Tinybow is not meant for children under 13.</p>
      </Prose>
    </PageShell>
  );
}
