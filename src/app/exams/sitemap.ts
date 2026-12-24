import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config/site";
import { categories, exams, examPath } from "@/lib/yvoexams/catalogue";
import { getGuide, isIndexable } from "@/lib/yvoexams/guides";
import { banks, practicePath } from "@/lib/yvoexams/learning";
import { HUB_PAGES, categoryPath } from "@/lib/yvoexams/seo";

// Exam sitemap at /exams/sitemap.xml. It uses only static data, so search engines
// can always read it, even if the database behind the main sitemap is down.

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/exams`, changeFrequency: "weekly", priority: 0.8 },
    ...categories.map((c) => ({ url: `${SITE_URL}${categoryPath(c.name)}`, changeFrequency: "weekly" as const, priority: 0.75 })),
    ...HUB_PAGES.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: new Date(p.updated), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...exams.filter(isIndexable).map((e) => ({
      url: `${SITE_URL}${examPath(e)}`,
      lastModified: new Date(getGuide(e)!.lastReviewed!),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.values(banks)
      .filter((b) => b.questions.every((q) => q.review === "expert-reviewed"))
      .map((b) => ({ url: `${SITE_URL}${practicePath(b.examSlug)}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
