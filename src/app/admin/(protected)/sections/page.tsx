import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";
import { CategoryManager } from "./category-manager";
import { TagManager } from "./tag-manager";

export const metadata: Metadata = { title: "Sections & tags" };

export default async function AdminSectionsPage() {
  await requireAdmin("taxonomy.manage");

  const [sections, categories, tags] = await Promise.all([
    prisma.section.findMany({
      orderBy: { displayOrder: "asc" },
      include: { parent: { select: { name: true } }, _count: { select: { guides: true, platforms: true, categories: true } } },
    }),
    prisma.guideCategory.findMany({
      where: { isDirectory: false },
      orderBy: [{ section: { displayOrder: "asc" } }, { displayOrder: "asc" }],
      include: { _count: { select: { guides: true } } },
    }),
    prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { guides: true } } },
    }),
  ]);

  const sectionOptions = sections.map((s) => ({ id: s.id, name: s.name }));

  return (
    <>
      <PageHeader
        title="Sections & tags"
        description="Add, rename, reorder or hide categories. Manage their subcategories and guide tags here."
        actions={<Link href="/admin/sections/new" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-black">Add category</Link>}
      />
      <PageBody className="flex flex-col gap-6">
        <Card className="flex flex-col gap-1 p-0">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold text-ink">Sections</h2>
          </div>
          <ul className="divide-y divide-border">
            {sections.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/sections/${s.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-white/[.02]"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {s.parent && <span className="text-ink-subtle">{s.parent.name} / </span>}{s.name}
                      {!s.isActive && <span className="ml-2 text-xs text-ink-subtle">(hidden)</span>}
                      {!s.showInMegaMenu && <span className="ml-2 text-xs text-ink-subtle">· not in menu</span>}
                    </p>
                    <p className="text-xs text-ink-subtle">
                      /{s.slug} · {s._count.guides} guides · {s._count.platforms} platforms ·{" "}
                      {s._count.categories} categories
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-ink-subtle" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <CategoryManager
          sections={sectionOptions}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            sectionId: c.sectionId,
            description: c.description ?? "",
            displayOrder: c.displayOrder,
            isActive: c.isActive,
            guideCount: c._count.guides,
          }))}
        />

        <TagManager
          tags={tags.map((t) => ({ id: t.id, name: t.name, guideCount: t._count.guides }))}
        />
      </PageBody>
    </>
  );
}
