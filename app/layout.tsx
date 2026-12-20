import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces, Nanum_Pen_Script } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--ff-fraunces",
  display: "swap",
});
const figtree = Figtree({ subsets: ["latin", "latin-ext"], variable: "--ff-figtree", display: "swap" });
const pen = Nanum_Pen_Script({ subsets: ["latin"], weight: "400", variable: "--ff-pen", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Tinybow: a gift they unwrap on their phone",
    template: "%s | Tinybow",
  },
  description:
    "Make a personal, animated gift in three minutes: memories, a letter and a coupon book, wrapped up as a present they open on their phone. Free to make.",
  applicationName: "Tinybow",
  openGraph: { siteName: "Tinybow", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0f3b2e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${figtree.variable} ${pen.variable} h-full antialiased`}>
      <body className="min-h-full">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
