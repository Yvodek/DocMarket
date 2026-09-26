import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";

export default async function RemoteCategoriesAdmin() {
  await requireAdmin("taxonomy.manage");
  const rows = await prisma.guideCategory.findMany({ where: { isDirectory: true, section: { slug: "remote-work" } }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }], include: { _count: { select: { platforms: true } } } });
  return <><PageHeader title="Remote Work categories" description="Edit a category to change its order, publication, images and SEO." actions={<Link href="/admin/remote-work/categories/new" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-black">Add category</Link>} /><PageBody className="space-y-3">{rows.map((row) => <Link href={`/admin/remote-work/categories/${row.id}`} key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface p-4"><span className="font-medium">{row.name}</span><span className="text-sm text-ink-muted">Order {row.displayOrder} · {row._count.platforms} platforms · {row.isActive ? "Published" : "Unpublished"}{row.featured ? " · Featured" : ""}</span></Link>)}</PageBody></>;
}
