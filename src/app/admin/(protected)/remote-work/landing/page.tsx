import { requireAdmin } from "@/lib/auth/current-admin";
import { prisma } from "@/lib/prisma";
import { readLanding } from "@/lib/remote-work-config";
import { PageHeader, PageBody } from "@/components/admin/page-header";
import { LandingForm } from "./landing-form";

export default async function LandingEditor() {
  await requireAdmin("taxonomy.manage");
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "remote-work" } });
  return <><PageHeader title="Remote Work landing page" description="Manage the public headline, descriptions, section headings and call to action." /><PageBody className="mx-auto max-w-3xl"><LandingForm values={readLanding(section.directorySettings)} /><a className="mt-5 block text-primary" href={`/admin/sections/${section.id}`}>Edit section navigation, visibility and SEO</a></PageBody></>;
}
