import { ImageResponse } from "next/og";
import { OCCASIONS } from "@/lib/occasions";
import { OG_SIZE, OgGiftBox, ogFonts } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Tinybow: a gift they unwrap on their phone";

export default async function Image() {
  const p = OCCASIONS.christmas.palette;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "0 80px",
          background: `radial-gradient(circle at 30% 20%, ${p.bg2}, ${p.bg} 75%)`,
          color: p.ink,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontFamily: "Pen", fontSize: 56, color: p.accent }}>tinybow</div>
          <div style={{ fontFamily: "Fraunces", fontSize: 84, lineHeight: 1.02, marginTop: 12 }}>A gift they unwrap on their phone</div>
          <div style={{ fontSize: 30, marginTop: 26, opacity: 0.8 }}>Memories, a letter and coupons. Ready in three minutes.</div>
        </div>
        <div style={{ display: "flex", width: 380, justifyContent: "center" }}>
          <OgGiftBox palette={p} size={340} />
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
