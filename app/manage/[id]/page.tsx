import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { ManagePanel } from "@/components/manage/ManagePanel";
import { priceConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Your gift",
  robots: { index: false, follow: false },
};

export default async function ManagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="min-h-dvh bg-tag">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-5 py-5">
        <Logo />
        <Link href="/create" className="text-[14px] font-semibold text-spruce underline underline-offset-4">
          Make another
        </Link>
      </header>
      <div className="px-5">
        <ManagePanel id={id} priceLabel={priceConfig().label} />
      </div>
    </div>
  );
}
