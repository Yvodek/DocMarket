import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { AutomationsForm } from "./automations-form";

export const metadata: Metadata = { title: "Automations" };

export default async function AutomationsPage() {
  await requireAdmin("settings.manage");
  const row = await prisma.settings.findUnique({ where: { id: "default" } });
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return (
    <>
      <PageHeader
        title="Automations"
        description="Hands-off tasks: expire dead bookings, publish scheduled guides, remind attendees."
      />
      <PageBody>
        <AutomationsForm
          settings={{
            autoExpireStaleBookings: row?.autoExpireStaleBookings ?? true,
            autoPublishScheduled: row?.autoPublishScheduled ?? true,
          }}
          cronUrl={`${base}/api/cron/all`}
          cronConfigured={Boolean(process.env.CRON_SECRET)}
        />
      </PageBody>
    </>
  );
}
