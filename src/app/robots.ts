import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/bookings/", "/my-bookings"],
    },
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/exams/sitemap.xml`],
    host: SITE_URL,
  };
}
