import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { RemoteCategoryForm } from "@/components/admin/remote-category-form";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";
import { MarkdownField } from "@/components/admin/markdown-field";
import { RowActions } from "@/components/admin/row-actions";
import { NICHE_FIELDS, MARKETPLACE_TYPES, readDetails, type MarketplaceType } from "@/lib/marketplace-config";
import { saveMarketplaceCategory, deleteMarketplaceCategory } from "../../actions";

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> }) {
  await requireAdmin("taxonomy.manage");
  const { id } = await params;
  const row = id === "new" ? null : await prisma.guideCategory.findFirst({ where: { id, isDirectory: true, section: { slug: "marketplace" } }, include: { relatedGuides: { select: { id: true } } } });
  if (id !== "new" && !row) notFound();
  const type = (row?.directoryType || (await searchParams).type || "PLATFORM") as MarketplaceType;
  if (!Object.hasOwn(MARKETPLACE_TYPES, type)) notFound();
  const values = row ? Object.fromEntries(Object.entries(row).filter(([, value]) => ["string", "boolean", "number"].includes(typeof value)).map(([key, value]) => [key, typeof value === "boolean" ? value : String(value)])) : { displayOrder: "0", isActive: false };
  const details = readDetails(row?.details);
  const guides = await prisma.guide.findMany({ where: { section: { slug: "marketplace" } }, orderBy: { title: "asc" }, select: { id: true, title: true }, take: 1000 });
  const listPath = `/admin/marketplace/categories?type=${type}`;
  return <><PageHeader title={row ? `Edit ${row.name}` : `New ${type === "NICHE" ? "product niche" : type === "ADVERTISING" ? "advertising resource" : "marketplace category"}`} description={MARKETPLACE_TYPES[type]} actions={<Link href={listPath}>Back to list</Link>} /><PageBody className="mx-auto max-w-3xl">
    <RemoteCategoryForm action={saveMarketplaceCategory.bind(null, row?.id || null)} values={values} visibilityNote="Unpublishing hides this item from Marketplace. A marketplace profile needs at least one published marketplace category to remain visible.">
      <input type="hidden" name="directoryType" value={type} />
      {type === "NICHE" && <Card className="space-y-5"><h2 className="font-semibold">Niche research</h2><p className="text-xs text-ink-muted">Record evidence, location and dates for demand or margin claims. Do not promise profitability.</p>{Object.entries(NICHE_FIELDS).map(([key, label]) => <MarkdownField key={key} name={key} label={label} defaultValue={details[key]} rows={4} />)}</Card>}
      <Card className="space-y-3"><h2 className="font-semibold">Linked guides</h2><p className="text-xs text-ink-muted">Create or edit guides in the existing guide editor, then select them here. Guides can also select this item as their primary category.</p><div className="max-h-60 space-y-2 overflow-auto">{guides.map((g) => <label key={g.id} className="flex items-start gap-2 text-sm"><input type="checkbox" name="guideIds" value={g.id} defaultChecked={row?.relatedGuides.some((linked) => linked.id === g.id)} />{g.title}</label>)}</div><Link href="/admin/guides/new" target="_blank" className="text-sm text-primary">Create guide in a new tab</Link></Card>
    </RemoteCategoryForm>
    {row && <div className="mt-5"><RowActions actions={[{ kind: "action", label: "Delete empty item", run: deleteMarketplaceCategory.bind(null, row.id), confirm: `Delete ${row.name}?`, danger: true, redirect: listPath }]} /></div>}
  </PageBody></>;
}
