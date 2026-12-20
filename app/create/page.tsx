import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/Logo";
import { Builder } from "@/components/builder/Builder";
import { priceConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Make a gift",
  description: "Make a personal, animated gift with memories, a letter and coupons. Free, no sign-up.",
};

export default function CreatePage() {
  return (
    <div className="min-h-dvh bg-tag">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
      </header>
      <Suspense fallback={null}>
        <Builder priceLabel={priceConfig().label} />
      </Suspense>
    </div>
  );
}
