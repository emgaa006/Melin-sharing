import Link from "next/link";

export default function GiftNotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-spruce px-6 text-tag">
      <div className="max-w-sm text-center">
        <p className="text-6xl" aria-hidden="true">🎁</p>
        <h1 className="mt-6 font-display text-4xl font-semibold leading-tight">This gift isn&apos;t here</h1>
        <p className="mt-4 text-lg text-tag/80">
          The person who made it may have deleted it, or the link got cut off when it was copied. Ask them to send it again.
        </p>
        <Link href="/create" className="mt-8 inline-block rounded-full bg-gold px-7 py-3.5 font-bold text-ink">
          Make your own gift
        </Link>
      </div>
    </main>
  );
}
