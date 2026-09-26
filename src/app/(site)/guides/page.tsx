import {prisma} from "@/lib/prisma";
import type { Metadata } from "next";
import { getPublishedGuides } from "@/lib/content";
import { getGuideSections } from "@/lib/sections";
import { brand } from "@/lib/config/brand";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Pagination } from "@/components/ui/pagination";
import { GuideCard } from "@/components/site/cards";
import { GuideFilters } from "./guide-filters";

export const metadata: Metadata = {
  title: `Guides — ${brand.name}`,
  description: "Step-by-step guides for navigating the online world.",
};

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function GuidesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = {
    q: one(sp.q), platform:one(sp.platform), guideType:one(sp.guideType),
    section: one(sp.section),
    difficulty: one(sp.difficulty),
    paid: one(sp.paid),
    sort: one(sp.sort),
    page: Number(one(sp.page) ?? "1") || 1,
  };

  const [{ guides, total, page, totalPages }, sections] = await Promise.all([
    getPublishedGuides(filters),
    getGuideSections(),
  ]);

  const [platforms,guideTypes]=await Promise.all([prisma.platform.findMany({where:{status:"PUBLISHED",section:{isActive:true}},select:{id:true,name:true},orderBy:{name:"asc"}}),prisma.guideType.findMany({orderBy:[{displayOrder:"asc"},{name:"asc"}]})]);
  return (
    <Container className="flex flex-col gap-8 py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Guides" }]} />
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Guides</h1>
        <p className="mt-1 text-ink-muted">{total} published guides</p>
      </div>

      <GuideFilters key={JSON.stringify(filters)} platforms={platforms} guideTypes={guideTypes}
        sections={sections.map((s) => ({ slug: s.slug, name: s.name }))}
        defaults={{
          q: filters.q ?? "", platform:filters.platform||"",guideType:filters.guideType||"",
          section: filters.section ?? "",
          difficulty: filters.difficulty ?? "",
          paid: filters.paid ?? "",
          sort: filters.sort ?? "newest",
        }}
      />

      {guides.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface py-16 text-center text-sm text-ink-subtle">
          No guides match your filters yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => (
            <GuideCard key={g.slug} guide={g} />
          ))}
        </div>
      )}

      <Pagination
        basePath="/guides"
        searchParams={{
          q: filters.q, platform:filters.platform,guideType:filters.guideType,
          section: filters.section,
          difficulty: filters.difficulty,
          paid: filters.paid,
          sort: filters.sort === "newest" ? undefined : filters.sort,
        }}
        page={page}
        totalPages={totalPages}
      />
    </Container>
  );
}
