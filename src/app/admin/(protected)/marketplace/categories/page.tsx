import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { MARKETPLACE_TYPES, marketplaceCategoryPath, type MarketplaceType } from "@/lib/marketplace-config";

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await requireAdmin("taxonomy.manage");
  const requested = (await searchParams).type || "PLATFORM";
  const type = (Object.hasOwn(MARKETPLACE_TYPES, requested) ? requested : "PLATFORM") as MarketplaceType;
  const rows = await prisma.guideCategory.findMany({ where: { section: { slug: "marketplace" }, isDirectory: true, directoryType: type }, orderBy: [{ displayOrder: "asc" }, { name: "asc" }] });
  return <><PageHeader title={MARKETPLACE_TYPES[type]} description="Edit, reorder, feature and publish content. Published updates appear on the next public page load." actions={<Link href={`/admin/marketplace/categories/new?type=${type}`} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-black">Add new</Link>} /><PageBody className="space-y-6">
    <nav className="flex flex-wrap gap-2">{Object.entries(MARKETPLACE_TYPES).map(([key, label]) => <Link href={`/admin/marketplace/categories?type=${key}`} key={key} className={`rounded-md border px-3 py-2 text-sm ${key === type ? "border-primary text-primary" : "border-border"}`}>{label}</Link>)}</nav>
    <div className="divide-y divide-border rounded-xl border border-border bg-surface">{rows.map((row) => <div key={row.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><Link href={`/admin/marketplace/categories/${row.id}`} className="font-medium hover:text-primary">{row.name}</Link><div className="flex gap-3 text-xs text-ink-muted"><span>Order {row.displayOrder}</span><span>{row.isActive ? "Published" : "Unpublished"}</span>{row.featured && <span>Featured</span>}{row.isActive && <Link href={marketplaceCategoryPath(row)} className="text-primary">View</Link>}</div></div>)}{!rows.length && <p className="p-6 text-sm text-ink-muted">No items yet. Add your first one.</p>}</div>
  </PageBody></>;
}
