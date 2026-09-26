import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { RemoteCategoryForm } from "@/components/admin/remote-category-form";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { RowActions } from "@/components/admin/row-actions";
import { saveRemoteCategory, deleteRemoteCategory } from "../../actions";

export default async function RemoteCategoryEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("taxonomy.manage");
  const { id } = await params;
  const isNew = id === "new";
  const row = isNew ? null : await prisma.guideCategory.findFirst({ where: { id, isDirectory: true, section: { slug: "remote-work" } } });
  if (!isNew && !row) notFound();
  const values = row ? Object.fromEntries(Object.entries(row).filter(([, v]) => typeof v === "string" || typeof v === "boolean" || typeof v === "number").map(([k, v]) => [k, typeof v === "boolean" ? v : String(v)])) : { displayOrder: "0", isActive: false };
  return <><PageHeader title={isNew ? "New Remote Work category" : `Edit ${row!.name}`} actions={<Link href="/admin/remote-work/categories">Back to categories</Link>} /><PageBody className="mx-auto max-w-3xl"><RemoteCategoryForm action={saveRemoteCategory.bind(null, isNew ? null : id)} values={values} />{row && <div className="mt-5"><RowActions actions={[{ kind: "action", label: "Delete empty category", run: deleteRemoteCategory.bind(null, id), danger: true, confirm: `Delete ${row.name}?`, redirect: "/admin/remote-work/categories" }]} /></div>}</PageBody></>;
}
