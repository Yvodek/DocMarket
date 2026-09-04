import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Instructors" };

export default async function AdminInstructorsPage() {
  await requireAdmin("instructors.manage");
  const instructors = await prisma.instructor.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { classes: true } } },
  });

  return (
    <>
      <PageHeader
        title="Instructors"
        description={`${instructors.length} instructor${instructors.length === 1 ? "" : "s"}`}
        actions={
          <Button href="/admin/instructors/new" size="sm">
            <Plus className="h-4 w-4" /> New instructor
          </Button>
        }
      />
      <PageBody>
        {instructors.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-surface py-16 text-center">
            <p className="text-sm font-medium text-ink">No instructors yet</p>
            <Link href="/admin/instructors/new" className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              Add an instructor
            </Link>
          </div>
        ) : (
          <Card className="p-0">
            <ul className="divide-y divide-border">
              {instructors.map((i) => (
                <li key={i.id}>
                  <Link href={`/admin/instructors/${i.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[.02]">
                    <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-background">
                      {i.avatarUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.avatarUrl} alt="" className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-ink">
                        {i.name}
                        {!i.isActive && <span className="ml-2 text-xs text-ink-subtle">(inactive)</span>}
                      </p>
                      <p className="text-xs text-ink-subtle">
                        {i.expertise || "—"} · {i._count.classes} class{i._count.classes === 1 ? "" : "es"}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </PageBody>
    </>
  );
}
