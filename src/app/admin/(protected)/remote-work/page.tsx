import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";

export default async function RemoteAdmin() {
  await requireAdmin("content.view");
  const where = { OR: [{ section: { slug: "remote-work" } }, { categories: { some: { isDirectory: true, section: { slug: "remote-work" } } } }] };
  const [categories, total, published, draft, featured, recent] = await Promise.all([
    prisma.guideCategory.count({ where: { section: { slug: "remote-work" }, isDirectory: true } }), prisma.platform.count({ where }),
    prisma.platform.count({ where: { ...where, status: "PUBLISHED" } }), prisma.platform.count({ where: { ...where, status: "DRAFT" } }),
    prisma.platform.count({ where: { ...where, featured: true } }),
    prisma.platform.findMany({ where, orderBy: { updatedAt: "desc" }, take: 10, select: { id: true, name: true, status: true, updatedAt: true } }),
  ]);
  return <><PageHeader title="Remote Work CMS" description="Manage the directory, platform profiles and learning content." /><PageBody className="space-y-8">
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">{[["Categories", categories], ["Platforms", total], ["Published", published], ["Drafts", draft], ["Featured", featured]].map(([label, value]) => <div key={label} className="rounded-lg border border-border bg-surface p-5"><p className="text-sm text-ink-muted">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p></div>)}</div>
    <nav className="flex flex-wrap gap-3">{[["Categories", "/admin/remote-work/categories"], ["Platforms", "/admin/platforms?section=remote-work"], ["Add platform", "/admin/platforms/new"], ["Landing page", "/admin/remote-work/landing"], ["Guides", "/admin/guides?section=remote-work"], ["Public directory", "/remote-work"]].map(([label, href]) => <Link key={href} href={href} className="rounded-md border border-border-strong px-4 py-2 text-sm font-medium">{label}</Link>)}</nav>
    <section><h2 className="mb-3 text-xl font-semibold">Recently updated platforms</h2><div className="divide-y divide-border rounded-lg border border-border">{recent.map((p) => <Link key={p.id} href={`/admin/platforms/${p.id}`} className="flex flex-wrap justify-between gap-2 p-4"><span>{p.name}</span><span className="text-sm text-ink-muted">{p.status} · {p.updatedAt.toLocaleDateString("en-GB")}</span></Link>)}</div></section>
  </PageBody></>;
}
