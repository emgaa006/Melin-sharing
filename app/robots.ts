import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/g/demo"], disallow: ["/api/", "/manage/", "/my", "/g/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
