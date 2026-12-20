import Link from "next/link";
import { BowMark } from "./brand/Logo";

export function SiteFooter() {
  return (
    <footer className="bg-spruce-deep text-tag/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <div className="flex items-center gap-2 text-tag">
            <BowMark className="h-6 w-8" />
            <span className="font-display text-[22px] font-semibold">tinybow</span>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed">Personal gifts you unwrap on a phone. Made for the moments a card isn&apos;t enough.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-2 text-[15px]">
          <Link href="/create" className="hover:text-tag">Make a gift</Link>
          <Link href="/g/demo" className="hover:text-tag">See an example</Link>
          <Link href="/ideas/last-minute-christmas-gift" className="hover:text-tag">Last-minute Christmas gift</Link>
          <Link href="/ideas/digital-coupon-book" className="hover:text-tag">Digital coupon book</Link>
          <Link href="/ideas/online-love-letter" className="hover:text-tag">Online love letter</Link>
          <Link href="/privacy" className="hover:text-tag">Privacy</Link>
          <Link href="/terms" className="hover:text-tag">Terms</Link>
          <Link href="/contact" className="hover:text-tag">Contact</Link>
        </nav>
      </div>
      <p className="border-t border-tag/10 py-5 text-center text-[13px] text-tag/50">© {new Date().getFullYear()} Tinybow</p>
    </footer>
  );
}
