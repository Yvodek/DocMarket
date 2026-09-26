import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/current-admin";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { SectionForm } from "@/components/admin/section-form";
import { createSection } from "../actions";

export const metadata = { title: "Add category" };

export default async function NewSectionPage() {
  await requireAdmin("taxonomy.manage");
  const parents = await prisma.section.findMany({where:{parentId:null},select:{id:true,name:true},orderBy:{name:"asc"}});
  return <>
    <PageHeader title="Add a category" description="Create a category page and add it to navigation without code." />
    <PageBody className="mx-auto max-w-3xl">
      <SectionForm action={createSection} isNew parents={parents} initial={{
        name: "", slug: "", tagline: "", description: "", iconKey: "",
        heroSearchHints: "", displayOrder: "0", isActive: true,
        showInMegaMenu: true, seoTitle: "", seoDescription: "",
      }} />
    </PageBody>
  </>;
}
