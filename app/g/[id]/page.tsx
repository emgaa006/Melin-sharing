import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { GiftExperience } from "@/components/experience/GiftExperience";
import { publicView } from "@/lib/gating";
import { loadGift } from "@/lib/load-gift";
import { OCCASIONS } from "@/lib/occasions";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const g = await loadGift(id);
  if (!g) return { title: "Gift not found", robots: { index: false, follow: false } };
  const title = `A gift for ${g.to}`;
  const description = `${g.from} made you something. Tap to unwrap it.`;
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website" },
    twitter: { title, description, card: "summary_large_image" },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const { id } = await params;
  const g = await loadGift(id);
  return { themeColor: g ? OCCASIONS[g.occasion].palette.bg : "#0f3b2e" };
}

export default async function GiftPage({ params }: Props) {
  const { id } = await params;
  const g = await loadGift(id);
  if (!g) notFound();
  return <GiftExperience gift={publicView(g)} />;
}
