import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { PrintButton } from "@/components/manage/PrintButton";
import { loadGift } from "@/lib/load-gift";
import { OCCASIONS } from "@/lib/occasions";
import { OgGiftBox } from "@/lib/og";
import { requestOrigin } from "@/lib/request-origin";

export const metadata: Metadata = { title: "Printable gift card", robots: { index: false, follow: false } };

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gift = await loadGift(id);
  if (!gift) notFound();
  const p = OCCASIONS[gift.occasion].palette;
  const url = `${await requestOrigin()}/g/${gift.id}`;
  const qr = await QRCode.toString(url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#231d17", light: "#ffffff" },
  });

  return (
    <main className="card-page flex min-h-dvh flex-col items-center gap-6 bg-[#e9e4da] px-4 py-10 print:block print:bg-white print:p-0">
      <style>{`@page { size: 105mm 148mm; margin: 0; } @media print { .no-print { display: none !important; } body { background: #fff; } }`}</style>
      <div className="no-print max-w-md text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">Your gift card</h1>
        <p className="mt-2 text-[15px] text-ink/70">
          It prints at postcard size (A6). Use thick paper if you have some, then slip it into an envelope.
        </p>
        <div className="mt-5">
          <PrintButton />
        </div>
      </div>

      <article
        className="flex flex-col overflow-hidden bg-white shadow-2xl print:shadow-none"
        style={{ width: "105mm", height: "148mm", printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      >
        <div
          className="relative flex flex-1 flex-col items-center justify-center"
          style={{ background: `radial-gradient(120% 90% at 50% 0%, ${p.bg2}, ${p.bg} 75%)`, color: p.ink }}
        >
          <OgGiftBox palette={p} size={150} />
          <p className="mt-1 font-pen text-[30px] leading-none">To: {gift.to}</p>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center text-ink">
          <p className="font-display text-[19px] font-semibold leading-tight">A gift is waiting for you</p>
          <div className="mt-3 h-[34mm] w-[34mm]" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="mt-2 text-[10px] text-ink/60">Point your phone camera at the code</p>
          <p className="mt-2 font-pen text-[26px] leading-none">From: {gift.from}</p>
        </div>
      </article>
    </main>
  );
}
