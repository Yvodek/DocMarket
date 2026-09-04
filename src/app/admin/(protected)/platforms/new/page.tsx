import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getSectionOptions } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { PlatformForm } from "@/components/admin/platform-form";
import { createPlatform } from "../actions";

export const metadata: Metadata = { title: "New platform" };

export default async function NewPlatformPage() {
  await requireAdmin("content.create");
  const sections = await getSectionOptions();

  return (
    <>
      <PageHeader
        title="New platform"
        description="Saved as a draft."
        actions={
          <Link href="/admin/platforms" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Platforms
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-3xl">
        <PlatformForm mode="create" action={createPlatform} sections={sections} />
      </PageBody>
    </>
  );
}
