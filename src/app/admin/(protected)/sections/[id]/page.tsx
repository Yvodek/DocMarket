import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { SectionForm, type SectionInitial } from "@/components/admin/section-form";
import { updateSection } from "../actions";

export const metadata: Metadata = { title: "Edit section" };

export default async function EditSectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("taxonomy.manage");
  const { id } = await params;
  const section = await prisma.section.findUnique({ where: { id } });
  if (!section) notFound();

  const initial: SectionInitial = {
    name: section.name,
    slug: section.slug,
    tagline: section.tagline ?? "",
    description: section.description ?? "",
    iconKey: section.iconKey ?? "",
    heroSearchHints: section.heroSearchHints.join(", "),
    displayOrder: String(section.displayOrder),
    isActive: section.isActive,
    showInMegaMenu: section.showInMegaMenu,
    seoTitle: section.seoTitle ?? "",
    seoDescription: section.seoDescription ?? "",
  };

  return (
    <>
      <PageHeader
        title={section.name}
        description={`/${section.slug}`}
        actions={
          <Link href="/admin/sections" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Sections &amp; tags
          </Link>
        }
      />
      <PageBody className="mx-auto max-w-3xl">
        <SectionForm action={updateSection.bind(null, section.id)} initial={initial} />
      </PageBody>
    </>
  );
}
