import { readContactConfig } from "@/lib/contact-config";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { brand } from "@/lib/config/brand";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

const s = (v: unknown) => (v == null ? "" : String(v));

export default async function SettingsPage() {
  await requireAdmin("settings.view");
  const row = await prisma.settings.findUnique({ where: { id: "default" } });

  return (
    <>
      <PageHeader title="Settings" description="Site-wide details and defaults." />
      <PageBody>
        <div className="mx-auto max-w-2xl">
          <SettingsForm contact={readContactConfig(row?.contactConfig)}
            settings={{
              siteName: s(row?.siteName) || brand.name,
              tagline: s(row?.tagline),
              contactEmail: s(row?.contactEmail),
              contactPhone: s(row?.contactPhone),
              telegramUrl: s(row?.telegramUrl),
              whatsappUrl: s(row?.whatsappUrl),
              currency: s(row?.currency) || "USD",
              senderName: s(row?.senderName),
              senderEmail: s(row?.senderEmail),
              seoTitle: s(row?.seoTitle),
              seoDescription: s(row?.seoDescription),
              analyticsId: s(row?.analyticsId),
            }}
          />
        </div>
      </PageBody>
    </>
  );
}
