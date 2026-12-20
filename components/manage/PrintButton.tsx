"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full bg-bow px-6 py-3 text-[16px] font-bold text-white shadow">
      Print this card
    </button>
  );
}
