import { proxyDetailsSchema } from "@/lib/proxy-config";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { platformSchema } from "@/lib/admin/content-schema";
import { UserFacingError } from "@/lib/admin/errors";
import type { z } from "zod";
import { sellerSchema } from "@/lib/marketplace-config";

export async function platformData(d: z.infer<typeof platformSchema>, form: FormData) {
  const categoryIds = [...new Set(form.getAll("categoryIds").map(String))];
  const guideIds = [...new Set(form.getAll("guideIds").map(String))];
  if (categoryIds.length > 50 || guideIds.length > 100) throw new UserFacingError("Too many linked items.");
  const valid = await prisma.guideCategory.count({ where: { id: { in: categoryIds }, isDirectory: true, directoryType: { in: ["PLATFORM", "PROXY_TYPE"] }, OR: [{ sectionId: d.sectionId }, { section: { slug: { in: ["remote-work", "marketplace"] } } }] } });
  if (valid !== categoryIds.length) throw new UserFacingError("Choose categories from the platform's section.");
  const validGuides = await prisma.guide.count({ where: { id: { in: guideIds } } });
  if (validGuides !== guideIds.length) throw new UserFacingError("One or more selected guides no longer exist.");
  const section = await prisma.section.findUnique({ where: { id: d.sectionId } });
  if (!section) throw new UserFacingError("Section not found.");
  if (section.slug === "remote-work" && categoryIds.length === 0) throw new UserFacingError("Choose at least one remote-work category.");
  if (section.slug === "marketplace" && !await prisma.guideCategory.count({ where: { id: { in: categoryIds }, sectionId: section.id, directoryType: "PLATFORM" } })) throw new UserFacingError("Choose at least one marketplace category.");
  if (section.slug === "proxies" && !await prisma.guideCategory.count({ where: { id: { in: categoryIds }, sectionId: section.id, directoryType: "PROXY_TYPE" } })) throw new UserFacingError("Choose at least one proxy type.");
  const proxy = proxyDetailsSchema.safeParse(Object.fromEntries(Object.entries(Object.fromEntries(form)).filter(([key]) => key.startsWith("proxy.")).map(([key, value]) => [key.slice(6), value])));
  if (!proxy.success) throw new UserFacingError("Keep each proxy detail field under 20,000 characters.");
  const seller = sellerSchema.safeParse(Object.fromEntries(Object.entries(Object.fromEntries(form)).filter(([key]) => key.startsWith("seller.")).map(([key, value]) => [key.slice(7), value])));
  if (!seller.success) throw new UserFacingError("Check the seller fields: use a full HTTP(S) registration URL and keep each text field under 20,000 characters.");
  const { slug, ...values } = d;
  void slug;
  return {
    ...values, displayOrder: d.displayOrder ?? 0,
    marketplaceDetails: seller.data,
    proxyDetails: proxy.data,
    faq: d.faq.length ? d.faq : Prisma.JsonNull,
    categories: { set: categoryIds.map((id) => ({ id })) },
    relatedGuides: { set: guideIds.map((id) => ({ id })) },
  };
}
