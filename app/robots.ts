import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/orders", "/checkout", "/bag", "/medical-card", "/auth", "/backend"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
