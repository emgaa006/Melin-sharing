"use client";

export default function GiftError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-spruce px-6 text-tag">
      <div className="max-w-sm text-center">
        <h1 className="font-display text-4xl font-semibold leading-tight">The gift didn&apos;t load</h1>
        <p className="mt-4 text-lg text-tag/80">Check your connection, then try again. The gift is still there.</p>
        <button type="button" onClick={reset} className="mt-8 rounded-full bg-gold px-7 py-3.5 font-bold text-ink">
          Try again
        </button>
      </div>
    </main>
  );
}
