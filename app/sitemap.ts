import type { MetadataRoute } from "next";
import { SEO_PAGES } from "@/lib/seo-pages";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/create`, lastModified: now, priority: 0.9 },
    { url: `${base}/g/demo`, lastModified: now, priority: 0.7 },
    ...SEO_PAGES.map((p) => ({ url: `${base}/ideas/${p.slug}`, lastModified: now, priority: 0.8 })),
    { url: `${base}/privacy`, lastModified: now, priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, priority: 0.2 },
    { url: `${base}/contact`, lastModified: now, priority: 0.2 },
  ];
}
