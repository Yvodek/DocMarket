import {guideExtrasSchema} from "@/lib/platform-guide-config";
import { z } from "zod";
import { platformDirectoryShape, httpUrl, imageUrl } from "@/lib/remote-work-config";

const DIFF = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;
const STATUS = ["DRAFT", "PENDING_REVIEW", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"] as const;

export const CLASS_CATEGORIES = [
  "FAFSA",
  "MARKETPLACE",
  "REMOTE_WORK",
  "VERIFICATION",
  "ONLINE_BUSINESS",
  "FREELANCING",
  "AI_WORK",
  "DIGITAL_SKILLS",
] as const;

export const RESOURCE_CATEGORIES = [
  "BANK",
  "PAYMENT_PROCESSOR",
  "ESCROW",
  "PROXY",
  "REMOTE_WORK",
  "MARKETPLACE",
  "EDUCATION",
] as const;

const opt = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null));

const optInt = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && /^\d+$/.test(v) ? Number(v) : null));

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]*$/, "Letters, numbers and hyphens only.")
  .max(90)
  .optional();

const seo = {
  seoTitle: opt(70),
  seoDescription: opt(180),
};

export const guideSchema = z.object({
  ...guideExtrasSchema,
  title: z.string().trim().min(4, "Give the guide a title.").max(180),
  slug: slugField,
  sectionId: z.string().min(1, "Choose a section."),
  categoryId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null)),
  platformId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null)),
  shortDescription: opt(200),
  content: z.string().trim().min(30, "Add at least a short body (30+ characters)."),
  featuredImageUrl: opt(500),
  authorName: opt(120),
  difficulty: z.enum(DIFF).default("BEGINNER"),
  readingMinutes: optInt,
  displayOrder: z.coerce.number().int().min(0).max(100000).default(0),
  isPaid: z.coerce.boolean().default(false),
  featured: z.coerce.boolean().default(false),
  tags: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 25)
    ),
  keywords: opt(300),
  faq: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v?.trim()) return null;
      try {
        const parsed = z.array(z.object({
          q: z.string().trim().min(1).max(300),
          a: z.string().trim().min(1).max(5000),
        })).max(30).safeParse(JSON.parse(v));
        if (parsed.success) return parsed.data;
      } catch {
        // Return a validation error instead of silently discarding FAQs.
      }
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Each FAQ needs a question and an answer (maximum 30)." });
      return z.NEVER;
    }),
  canonicalUrl: opt(300),
  scheduledFor: z
    .string()
    .optional()
    .transform((v) => (v ? new Date(v) : null)),
  ...seo,
});

export const platformSchema = z.object({
  ...platformDirectoryShape,
  name: z.string().trim().min(2).max(120),
  slug: slugField,
  sectionId: z.string().min(1, "Choose a section."),
  kind: z.enum(["REMOTE_WORK", "MARKETPLACE", "PROXY"]).default("REMOTE_WORK"),
  tagline: opt(200),
  overview: opt(20000),
  logoUrl: imageUrl,
  officialUrl: httpUrl,
  workType: opt(120),
  requirements: opt(10000),
  geoAvailability: opt(200),
  skillsNeeded: opt(300),
  earningInfo: opt(10000),
  featured: z.coerce.boolean().default(false),
  displayOrder: optInt,
  ...seo,
});

export const resourceSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: slugField,
  category: z.enum(RESOURCE_CATEGORIES),
  description: opt(10000),
  websiteUrl: opt(500),
  officialUrl: opt(500),
  country: opt(80),
  region: opt(80),
  availability: opt(200),
  requirements: opt(5000),
  verificationRequirements: opt(5000),
  fees: opt(200),
  processingTime: opt(120),
  currencies: opt(120),
  rating: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && /^\d(\.\d)?$/.test(v) ? Number(v) : null)),
  featured: z.coerce.boolean().default(false),
  displayOrder: optInt,
  ...seo,
});

export const classSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: slugField,
  description: z.string().trim().min(20, "Add a description."),
  category: z.enum(CLASS_CATEGORIES),
  level: z.enum(DIFF).default("BEGINNER"),
  durationMinutes: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, "Enter minutes."),
  price: z
    .string()
    .trim()
    .transform((v) => v.replace(/[$,\s]/g, ""))
    .refine((v) => v === "" || /^\d+(\.\d{1,2})?$/.test(v), "Enter a price like 29 or 29.00."),
  currency: z.string().trim().min(3).max(3).toUpperCase().default("USD"),
  whatYouLearn: opt(5000),
  requirements: opt(5000),
  coverImageUrl: opt(500),
  instructorId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null)),
  featured: z.coerce.boolean().default(false),
  ...seo,
});

export const instructorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugField,
  bio: opt(5000),
  avatarUrl: opt(500),
  expertise: opt(200),
  isActive: z.coerce.boolean().default(true),
});

export const sectionSchema = z.object({
  parentId: z.string().uuid().or(z.literal("")).optional().transform(v => v || null),
  name: z.string().trim().min(2).max(80),
  slug: slugField,
  tagline: opt(200),
  description: opt(2000),
  iconKey: opt(40),
  heroSearchHints: z
    .string()
    .optional()
    .transform((v) =>
      (v ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 12)
    ),
  displayOrder: optInt,
  isActive: z.coerce.boolean().default(false),
  showInMegaMenu: z.coerce.boolean().default(false),
  ...seo,
});

export const guideCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  sectionId: z
    .string()
    .optional()
    .transform((v) => (v ? v : null)),
  description: opt(500),
  displayOrder: optInt,
  isActive: z.coerce.boolean().default(false),
});

export const sessionSchema = z.object({
  startsAt: z.string().trim().min(1, "Choose a start time."),
  endsAt: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : null)),
  seats: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, "Enter seats."),
  meetingUrl: opt(500),
  notes: opt(1000),
});

export const CONTENT_STATUSES = STATUS;
