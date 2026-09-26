import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { brand } from "@/lib/config/brand";

import { readContactConfig, safeChannelUrl, type ContactSettings } from "@/lib/contact-config";

export type SiteSettings = {
  siteName: string;
  tagline: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contact: ContactSettings;
};

/** Public-site settings with brand fallbacks. Memoised per request. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const row = await prisma.settings
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  return {
    siteName: row?.siteName || brand.name,
    tagline: row?.tagline ?? brand.tagline,
    contactEmail: row?.contactEmail ?? brand.contactEmail,
    contactPhone: row?.contactPhone ?? null,
    contact: { ...readContactConfig(row?.contactConfig), telegramUrl: safeChannelUrl(row?.telegramUrl, "telegram"), whatsappUrl: safeChannelUrl(row?.whatsappUrl, "whatsapp") },
  };
});
