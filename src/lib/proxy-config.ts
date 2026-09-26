import { z } from "zod";
import { directoryCategorySchema, landingSchema } from "@/lib/remote-work-config";

export const PROXY_GROUPS = { PROXY_TYPE: "Proxy types", PROXY_USE_CASE: "Proxy use cases", PROXY_TOPIC: "Learning topics & tools" } as const;
export type ProxyGroup = keyof typeof PROXY_GROUPS;
export const PROXY_COMPARISON_FIELDS = {
  speed: "Speed / test evidence", locations: "Location availability", rotation: "Rotation options",
  stickySessions: "Sticky sessions", authentication: "Authentication methods", pricingModel: "Pricing model",
  bandwidth: "Bandwidth", api: "API availability", useCases: "Suitable use cases",
} as const;
export const PROXY_FIELDS = {
  ...PROXY_COMPARISON_FIELDS, features: "Dashboard & features", limitations: "Limitations", setupGuide: "Setup guide", sources: "Sources and review notes",
} as const;
const detailText = () => z.string().trim().max(20000).default("");
const detailShape = Object.fromEntries(Object.keys(PROXY_FIELDS).map((key) => [key, detailText()])) as { [Key in keyof typeof PROXY_FIELDS]: ReturnType<typeof detailText> };
export const proxyDetailsSchema = z.object(detailShape);
export const proxyCategorySchema = directoryCategorySchema.extend({ directoryType: z.enum(["PROXY_TYPE", "PROXY_USE_CASE", "PROXY_TOPIC"]) });
export function proxyTopicPath(topic: { slug: string; directoryType: string }) {
  return `/proxies/${topic.directoryType === "PROXY_TYPE" ? "types" : topic.directoryType === "PROXY_USE_CASE" ? "use-cases" : "topics"}/${topic.slug}`;
}
export const PROXY_LANDING = {
  heroTitle: "Understand proxies. Choose with confidence.",
  description: "Practical guides for privacy, development, testing and legitimate research. Learn how proxies work, compare types and providers, and troubleshoot your setup.",
  featuredTitle: "Featured providers", popularTitle: "Compare proxy providers", guidesTitle: "Latest proxy guides",
  ctaTitle: "Find the right fit for your use case", ctaDescription: "Compare protocol support, locations, session behavior, pricing and trust. No provider or proxy type is universally best.",
  ctaLabel: "Open comparison", ctaHref: "/proxies/compare",
  typesTitle: "Proxy types", useCasesTitle: "Legitimate proxy use cases", topicsTitle: "Learn, set up and troubleshoot",
  freeWarning: "Do not use unknown free proxies for banking, payments, passwords, sensitive accounts or private business information. Unknown operators may log traffic or manipulate connections.",
};
export const proxyLandingSchema = landingSchema.extend({ typesTitle: z.string().trim().min(1).max(120), useCasesTitle: z.string().trim().min(1).max(120), topicsTitle: z.string().trim().min(1).max(120), freeWarning: z.string().trim().min(1).max(2000) });
export function readProxyLanding(value: unknown) { const result = proxyLandingSchema.safeParse(value); return result.success ? result.data : PROXY_LANDING; }
