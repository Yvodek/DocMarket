import { z } from "zod";

export const AVAILABILITY = {
  CHECK_OFFICIAL: "Check official availability",
  OPEN: "Applications open",
  LIMITED: "Limited availability",
  WAITLIST: "Waitlist",
  CLOSED: "Applications closed",
} as const;

export const httpUrl = z.string().trim().max(2000).refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}, "Enter a complete http:// or https:// URL.").optional().transform((value) => value || null);

export const imageUrl = z.string().trim().max(2000).refine((value) => {
  if (!value || /^\/api\/media\/[a-zA-Z0-9/_%.-]+$/.test(value)) return true;
  return httpUrl.safeParse(value).success;
}, "Choose an uploaded image or a valid HTTP(S) image URL.").optional().transform((value) => value || null);

const text = (max = 20000) => z.string().trim().max(max).optional().transform((v) => v || null);
const list = z.string().max(4000).optional().transform((v) => [...new Set((v || "").split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 100));
export const faqInput = z.string().optional().transform((v, ctx) => {
  try {
    const parsed = z.array(z.object({ q: z.string().trim().min(1).max(300), a: z.string().trim().min(1).max(5000) })).max(30).safeParse(JSON.parse(v || "[]"));
    if (parsed.success) return parsed.data;
  } catch { /* surface invalid input below */ }
  ctx.addIssue({ code: "custom", message: "Enter a question and answer for each FAQ." });
  return z.NEVER;
});

export const platformDirectoryShape = {
  applicationUrl: httpUrl, coverImageUrl: imageUrl,
  countries: list, eligibility: text(), equipment: text(1000),
  applicationProcess: text(), assessmentInformation: text(), projectTypes: text(),
  availabilityStatus: z.enum(["CHECK_OFFICIAL", "OPEN", "LIMITED", "WAITLIST", "CLOSED"]).default("CHECK_OFFICIAL"),
  paymentMethods: list, minimumPayout: text(200), paymentFrequency: text(300),
  withdrawalInformation: text(), verificationRequirements: text(), commonIssues: text(), tips: text(),
  faq: faqInput, canonicalUrl: httpUrl, ogTitle: text(100), ogDescription: text(300), socialImageUrl: imageUrl,
  lastReviewedAt: z.string().optional().transform((v, ctx) => {
    if (!v) return null;
    const date = new Date(v);
    if (!Number.isNaN(date.getTime())) return date;
    ctx.addIssue({ code: "custom", message: "Enter a valid review date." });
    return z.NEVER;
  }),
};
export const PLATFORM_DIRECTORY_FIELDS = Object.keys(platformDirectoryShape);

export const directoryCategorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  shortDescription: text(240), description: text(), imageUrl, bannerImageUrl: imageUrl,
  iconKey: text(40), featured: z.coerce.boolean().default(false), isActive: z.coerce.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(100000).default(0),
  seoTitle: text(70), seoDescription: text(180), canonicalUrl: httpUrl,
  ogTitle: text(100), ogDescription: text(300), socialImageUrl: imageUrl,
});

export const landingSchema = z.object({
  heroTitle: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000),
  featuredTitle: z.string().trim().min(1).max(100),
  popularTitle: z.string().trim().min(1).max(100),
  guidesTitle: z.string().trim().min(1).max(100),
  ctaTitle: z.string().trim().min(1).max(160),
  ctaDescription: z.string().trim().max(500),
  ctaLabel: z.string().trim().min(1).max(60),
  ctaHref: z.string().trim().regex(/^\/(?!\/)[a-zA-Z0-9/?=&%#_-]*$/, "Use a site-relative link such as /guides."),
});
export const DEFAULT_LANDING = {
  heroTitle: "Find legitimate remote work opportunities",
  description: "Discover platforms, understand requirements, prepare your application and learn how to get paid. Choose your next step with confidence.",
  featuredTitle: "Featured platforms", popularTitle: "Popular platforms", guidesTitle: "Latest remote-work guides",
  ctaTitle: "A clearer path to your next opportunity",
  ctaDescription: "Learn how to prepare, apply and build the skills you need with our practical guides.",
  ctaLabel: "Explore remote-work guides", ctaHref: "/guides?section=remote-work",
};

export function readLanding(value: unknown) {
  const result = landingSchema.safeParse(value);
  return result.success ? result.data : DEFAULT_LANDING;
}

export function readFaq(value: unknown): { q: string; a: string }[] {
  const parsed = z.array(z.object({ q: z.string(), a: z.string() })).safeParse(value);
  return parsed.success ? parsed.data : [];
}
