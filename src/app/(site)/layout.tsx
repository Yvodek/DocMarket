import { getSiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { prisma } from "@/lib/prisma";
import { ContactSystem, ContactPlacement } from "@/components/layout/contact-buttons";

// Public content reflects the latest saved/published database state on each request.
export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const sections = await prisma.section.findMany({where: {isActive: true}, select: {slug: true}});

  return (
    <ContactSystem settings={settings.contact}>
      <SiteHeader />
      <main className="flex-1">{children}<ContactPlacement settings={settings.contact} sectionPaths={sections.map(s => "/"+s.slug)} /></main>
      <SiteFooter />

    </ContactSystem>
  );
}
