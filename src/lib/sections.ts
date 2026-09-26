import { prisma } from "@/lib/prisma";

// The 10 primary navigation sections. `path` is where the mega-menu
// points; content sections use /[slug], the three index sections have
// their own routes.
export const PRIMARY_SECTIONS = [
  { slug: "study-in-usa", name: "Study in USA", path: "/study-in-usa" },
  { slug: "marketplace", name: "Marketplace", path: "/marketplace" },
  { slug: "remote-work", name: "Remote Work", path: "/remote-work" },
  { slug: "verification", name: "Verification & Compliance", path: "/verification" },
  { slug: "withdrawals", name: "Withdrawal & Banking", path: "/withdrawals" },
  { slug: "proxies", name: "Proxies & Privacy", path: "/proxies" },
  { slug: "escrow", name: "Escrow Services", path: "/escrow" },
  { slug: "classes", name: "Classes", path: "/classes" },
  { slug: "guides", name: "Guides", path: "/guides" },
  { slug: "resources", name: "Resources", path: "/resources" },
] as const;

export function sectionPath(slug: string): string {
  return PRIMARY_SECTIONS.find((s) => s.slug === slug)?.path ?? `/${slug}`;
}

export async function getMegaMenuSections() {
  const rows = await prisma.section.findMany({
    where: { isActive: true, showInMegaMenu: true, parentId: null },
    orderBy: { displayOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      tagline: true,
      iconKey: true,
      _count: {
        select: {
          guides: { where: { status: "PUBLISHED" } },
          platforms: { where: { status: "PUBLISHED" } },
        },
      },
    },
  });
  return rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    iconKey: s.iconKey,
    path: sectionPath(s.slug),
    guideCount: s._count.guides,
    platformCount: s._count.platforms,
  }));
}

export async function getSectionBySlug(slug: string) {
  return prisma.section.findFirst({ where: { slug, isActive: true } });
}

export async function getGuideSections() { return prisma.section.findMany({where:{isActive:true},select:{slug:true,name:true,parent:{select:{name:true}}},orderBy:[{displayOrder:"asc"},{name:"asc"}]}).then(rows=>rows.map(s=>({slug:s.slug,name:s.parent ? `${s.parent.name} / ${s.name}` : s.name}))); }
