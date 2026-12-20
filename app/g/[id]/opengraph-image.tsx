import { ImageResponse } from "next/og";
import { loadGift } from "@/lib/load-gift";
import { OCCASIONS } from "@/lib/occasions";
import { OG_SIZE, OgGiftBox, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A gift is waiting. Tap to unwrap it.";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const gift = await loadGift(id).catch(() => null);
  const occasion = OCCASIONS[gift?.occasion ?? "christmas"];
  const p = occasion.palette;
  const to = gift?.to ?? "you";
  const headline = `A gift for ${to}`;
  const fontSize = headline.length > 34 ? 60 : headline.length > 22 ? 74 : 92;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 70px",
          background: `radial-gradient(circle at 30% 20%, ${p.bg2}, ${p.bg} 75%)`,
          color: p.ink,
        }}
      >
        <div style={{ display: "flex", width: 430, justifyContent: "center" }}>
          <OgGiftBox palette={p} size={380} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingLeft: 30 }}>
          <div style={{ fontFamily: "Fraunces", fontSize, lineHeight: 1.04, fontWeight: 600 }}>{headline}</div>
          {gift && (
            <div style={{ fontFamily: "Pen", fontSize: 64, color: p.accent, marginTop: 18 }}>{`from ${gift.from}`}</div>
          )}
          <div style={{ display: "flex", marginTop: 34 }}>
            <div
              style={{
                display: "flex",
                background: p.paper,
                color: p.paperInk,
                borderRadius: 999,
                padding: "16px 34px",
                fontSize: 32,
                fontFamily: "Fraunces",
                fontWeight: 600,
              }}
            >
              Tap to unwrap
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
