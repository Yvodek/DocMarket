import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { brand } from "@/lib/config/brand";

export type SiteSettings = {
  siteName: string;
  tagline: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  telegramUrl: string | null;
  whatsappUrl: string | null;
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
    telegramUrl: normalizeTelegram(row?.telegramUrl),
    whatsappUrl: normalizeWhatsApp(row?.whatsappUrl),
  };
});

function normalizeTelegram(value?: string | null): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  return `https://t.me/${v.replace(/^@/, "")}`;
}

function normalizeWhatsApp(value?: string | null): string | null {
  const v = value?.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const digits = v.replace(/[^\d]/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}
