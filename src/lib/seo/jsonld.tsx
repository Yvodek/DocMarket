import { brand } from "@/lib/config/brand";
import { SITE_URL, absoluteUrl } from "@/lib/config/site";

type Json = Record<string, unknown>;

/**
 * Renders a JSON-LD <script>. `data` is trusted, app-generated content;
 * we still escape "<" to keep it from breaking out of the script tag.
 */
export function JsonLd({ data }: { data: Json | Json[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export function organizationJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    url: SITE_URL,
    description: brand.description,
  };
}

export function websiteJsonLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brand.name,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[]
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  author?: string | null;
  datePublished?: Date | null;
  dateModified?: Date | null;
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description ?? undefined,
    mainEntityOfPage: absoluteUrl(input.path),
    image: input.image ?? undefined,
    author: { "@type": input.author ? "Person" : "Organization", name: input.author ?? brand.name },
    publisher: { "@type": "Organization", name: brand.name },
    datePublished: input.datePublished?.toISOString(),
    dateModified: (input.dateModified ?? input.datePublished)?.toISOString(),
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function courseJsonLd(input: {
  title: string;
  description: string;
  path: string;
  provider?: string;
  priceCents?: number;
  currency?: string;
  nextSessions?: { startsAt: Date; endsAt: Date | null }[];
}): Json {
  const offers =
    input.priceCents !== undefined
      ? {
          "@type": "Offer",
          price: (input.priceCents / 100).toFixed(2),
          priceCurrency: input.currency ?? brand.currency,
          category: input.priceCents === 0 ? "Free" : "Paid",
        }
      : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    provider: { "@type": "Organization", name: input.provider ?? brand.name },
    offers,
    hasCourseInstance: input.nextSessions?.map((s) => ({
      "@type": "CourseInstance",
      courseMode: "Online",
      startDate: s.startsAt.toISOString(),
      endDate: s.endsAt?.toISOString(),
    })),
  };
}
