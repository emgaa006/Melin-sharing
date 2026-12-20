import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f3b2e" }}>
        <svg width="130" height="130" viewBox="0 0 64 64">
          <path d="M32 34 C 25 20, 9 16, 11 29 C 12 39, 25 39, 32 34 Z" fill="#d62839" />
          <path d="M32 34 C 39 20, 55 16, 53 29 C 52 39, 39 39, 32 34 Z" fill="#d62839" />
          <path d="M30 37 L 22 52 L 27 50 L 29 54 L 33 38 Z M34 37 L 42 52 L 37 50 L 35 54 L 31 38 Z" fill="#a81c2b" />
          <rect x="27.5" y="29.5" width="9" height="9" rx="3.5" fill="#e9b949" />
        </svg>
      </div>
    ),
    size,
  );
}
