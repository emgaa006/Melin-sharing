"use client";

import QRCode from "qrcode";
import { useEffect, useRef } from "react";

export function QrCode({ url, fileName }: { url: string; fileName: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvas.current) {
      void QRCode.toCanvas(canvas.current, url, {
        width: 240,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#231d17", light: "#ffffff" },
      });
    }
  }, [url]);

  function download() {
    const c = canvas.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = fileName;
    a.click();
  }

  return (
    <div className="flex flex-col items-center">
      <canvas ref={canvas} className="h-[200px] w-[200px] rounded-xl bg-white p-2 shadow" aria-label="QR code for the gift link" role="img" />
      <button type="button" onClick={download} className="mt-3 text-[14px] font-semibold text-spruce underline underline-offset-4">
        Download QR code
      </button>
    </div>
  );
}
