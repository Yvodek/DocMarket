import { z } from "zod";
import { directoryCategorySchema, httpUrl, landingSchema } from "./remote-work-config";

export const MARKETPLACE_TYPES = {
  PLATFORM: "Marketplace categories", NICHE: "Product niches", ADVERTISING: "Advertising & Ads", RESEARCH: "Product research",
} as const;
export type MarketplaceType = keyof typeof MARKETPLACE_TYPES;
export const NICHE_FIELDS = {
  exampleProducts: "Example products", targetCustomer: "Target customer", demand: "Demand",
  competition: "Competition", startupCost: "Startup cost", marginPotential: "Margin potential",
  repeatPurchase: "Repeat-purchase potential", seasonality: "Seasonality",
  shippingConsiderations: "Shipping considerations", advertisingConsiderations: "Advertising considerations",
  evidence: "Research evidence and sources",
} as const;
export const SELLER_FIELDS = {
  gettingStarted: "What you need to get started", sellerRequirements: "Seller requirements",
  productsAllowed: "Products allowed / types", setupProcess: "Seller setup process",
  listingProcess: "How to create listings", fees: "Fees", shipping: "Shipping",
  returns: "Returns", advertisingOptions: "Advertising options",
} as const;
const sellerText = () => z.string().trim().max(20000).default("");
const sellerFields = Object.fromEntries(Object.keys(SELLER_FIELDS).map((key) => [key, sellerText()])) as { [Key in keyof typeof SELLER_FIELDS]: ReturnType<typeof sellerText> };
export const sellerSchema = z.object({ sellerUrl: httpUrl, ...sellerFields });
export const marketplaceCategorySchema = directoryCategorySchema.extend({
  directoryType: z.enum(["PLATFORM", "NICHE", "ADVERTISING", "RESEARCH"]),
});
export const nicheSchema = z.object(Object.fromEntries(Object.keys(NICHE_FIELDS).map((key) => [key, z.string().trim().max(10000).default("")])));
export function readDetails(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}
export function marketplaceCategoryPath(category: { slug: string; directoryType: string }) {
  const area = category.directoryType === "NICHE" ? "niches" : category.directoryType === "ADVERTISING" ? "advertising" : category.directoryType === "RESEARCH" ? "research" : "categories";
  return `/marketplace/${area}/${category.slug}`;
}
export const MARKETPLACE_LANDING = {
  heroTitle: "Build your next online business with confidence",
  description: "Choose where to sell, research product niches, understand seller requirements and learn how to advertise. Practical guidance for your next step.",
  featuredTitle: "Featured marketplaces", popularTitle: "Major marketplaces", guidesTitle: "Latest marketplace guides",
  ctaTitle: "Research before you invest", ctaDescription: "Compare demand, costs and competition before committing to stock or advertising.",
  ctaLabel: "Explore product research", ctaHref: "/marketplace/research",
  categoriesTitle: "Choose where to sell", nichesTitle: "Explore product niches", adsTitle: "Advertising & Ads", researchTitle: "Product research",
};
export const marketplaceLandingSchema = landingSchema.extend({
  categoriesTitle: z.string().trim().min(1).max(120), nichesTitle: z.string().trim().min(1).max(120),
  adsTitle: z.string().trim().min(1).max(120), researchTitle: z.string().trim().min(1).max(120),
});
export function readMarketplaceLanding(value: unknown) {
  const result = marketplaceLandingSchema.safeParse(value);
  return result.success ? result.data : MARKETPLACE_LANDING;
}
