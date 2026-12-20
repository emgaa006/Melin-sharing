import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import { MyGifts } from "@/components/manage/MyGifts";

export const metadata: Metadata = { title: "My gifts", robots: { index: false, follow: false } };

export default function MyGiftsPage() {
  return (
    <div className="min-h-dvh bg-tag">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-5 py-5">
        <Logo />
      </header>
      <main className="mx-auto max-w-2xl px-5 pb-20">
        <h1 className="font-display text-4xl font-semibold">My gifts</h1>
        <p className="mt-2 text-[15px] text-ink/70">Gifts made in this browser.</p>
        <MyGifts />
      </main>
    </div>
  );
}
