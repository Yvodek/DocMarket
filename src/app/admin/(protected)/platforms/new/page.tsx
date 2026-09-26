import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { getSectionOptions, getPlatformDirectoryOptions } from "@/lib/admin/content";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { PlatformForm } from "@/components/admin/platform-form";
import { createPlatform } from "../actions";

export const metadata: Metadata = { title: "New platform" };

export default async function NewPlatformPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  await requireAdmin("content.create");
  const sections = await getSectionOptions();
  const directory = await getPlatformDirectoryOptions();
  const requested = (await searchParams).section;
  if (requested) { const { prisma } = await import("@/lib/prisma"); const section = await prisma.section.findUnique({ where: { slug: requested }, select: { id: true } }); if (section) directory.defaultSectionId = section.id; }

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
        <PlatformForm mode="create" action={createPlatform} sections={sections} {...directory} />
      </PageBody>
    </>
  );
}
