import { PROXY_FIELDS, proxyTopicPath } from "@/lib/proxy-config";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readDetails, SELLER_FIELDS } from "@/lib/marketplace-config";
import { after } from "next/server";
import { ExternalLink, ArrowRight } from "lucide-react";
import { getRemotePlatform } from "@/lib/remote-work";
import { AVAILABILITY, readFaq, httpUrl } from "@/lib/remote-work-config";
import { prisma } from "@/lib/prisma";
import { renderMarkdown } from "@/lib/markdown";
import { trackEvent } from "@/lib/analytics-track";
import { JsonLd, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo/jsonld";
import { absoluteUrl } from "@/lib/config/site";
import { Container } from "@/components/ui/container";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FeaturedPlatformGuides, PlatformGuideSections } from "@/components/site/platform-guides";
import { RemoteCardGrid } from "@/components/site/remote-directory";

export function platformMetadata(p: NonNullable<Awaited<ReturnType<typeof getRemotePlatform>>>["platform"], directory = "remote-work"): Metadata {
  return { title: p.seoTitle || p.name, description: p.seoDescription || p.tagline || undefined, alternates: { canonical: p.canonicalUrl || `/${directory}/${p.slug}` }, openGraph: { title: p.ogTitle || p.seoTitle || p.name, description: p.ogDescription || p.seoDescription || p.tagline || undefined, url: `/${directory}/${p.slug}`, images: p.socialImageUrl || p.coverImageUrl ? [p.socialImageUrl || p.coverImageUrl!] : undefined }, twitter: { card: "summary_large_image", title: p.ogTitle || p.name, description: p.ogDescription || p.tagline || undefined, images: p.socialImageUrl ? [p.socialImageUrl] : undefined } };
}

function Body({ title, content, id }: { title: string; content?: string | null; id: string }) {
  return content ? <section id={id} className="scroll-mt-24 space-y-3"><h2 className="text-xl font-semibold">{title}</h2><div className="prose-guide break-words text-sm" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} /></section> : null;
}

export async function PlatformProfile({ data, directory = "remote-work" }: { data: NonNullable<Awaited<ReturnType<typeof getRemotePlatform>>>; directory?: "remote-work" | "marketplace" | "proxies" }) {
  const isProxy = directory === "proxies";
  const isMarketplace = directory === "marketplace";
  const directoryLabel = isProxy ? "Proxies" : isMarketplace ? "Marketplace" : "Remote Work";
  const { platform: p, guides, related } = data;
  const faq = readFaq(p.faq);
  after(async () => {
    trackEvent({ type: "PLATFORM_VIEW", entityType: "Platform", entityId: p.id, path: `/${directory}/${p.slug}` });
    await prisma.platform.update({ where: { id: p.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});
  });
  const seller = readDetails(p.marketplaceDetails);
  const applicationUrl = isProxy ? null : isMarketplace ? seller.sellerUrl : p.applicationUrl;
  const blocks = isProxy ? [{ id: "overview", title: "Overview", content: p.overview }, ...Object.entries(PROXY_FIELDS).map(([key,title]) => ({ id:key, title, content:readDetails(p.proxyDetails)[key] }))] : isMarketplace ? [
    { id: "overview", title: "Overview", content: p.overview },
    ...Object.entries(SELLER_FIELDS).map(([key, title]) => ({ id: key, title, content: seller[key] })),
    { id: "verification", title: "Verification requirements", content: p.verificationRequirements },
    { id: "payments", title: "Payment methods & withdrawals", content: [p.paymentMethods.join(", "), p.withdrawalInformation].filter(Boolean).join("\n\n") },
  ] : [
    { id: "overview", title: "Overview", content: p.overview },
    { id: "eligibility", title: "Eligibility & requirements", content: [p.eligibility, p.requirements, p.skillsNeeded ? `### Skills\n\n${p.skillsNeeded}` : "", p.equipment ? `### Equipment\n\n${p.equipment}` : ""].filter(Boolean).join("\n\n") },
    { id: "apply", title: "How to apply", content: p.applicationProcess },
    { id: "assessment", title: "Assessment preparation", content: p.assessmentInformation },
    { id: "work", title: "Work & projects", content: p.projectTypes },
    { id: "payments", title: "Payments & withdrawals", content: [p.earningInfo, p.paymentMethods.length ? `### Payment methods\n\n${p.paymentMethods.join(", ")}` : "", p.paymentFrequency ? `### Frequency\n\n${p.paymentFrequency}` : "", p.minimumPayout ? `### Minimum payout\n\n${p.minimumPayout}` : "", p.withdrawalInformation].filter(Boolean).join("\n\n") },
    { id: "verification", title: "Verification", content: p.verificationRequirements },
    { id: "issues", title: "Common issues", content: p.commonIssues },
    { id: "tips", title: "Practical tips", content: p.tips },
  ];
  return <Container className="space-y-8 py-8 sm:py-12">
    <JsonLd data={[breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: directoryLabel, path: `/${directory}` }, { name: p.name, path: `/${directory}/${p.slug}` }]), { "@context": "https://schema.org", "@type": "WebPage", name: p.seoTitle || p.name, description: p.seoDescription || p.tagline, url: absoluteUrl(`/${directory}/${p.slug}`), dateModified: p.updatedAt.toISOString(), about: { "@type": "Organization", name: p.name, url: p.officialUrl || undefined } }, ...(faq.length ? [faqJsonLd(faq)] : [])]} />
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: directoryLabel, href: `/${directory}` }, { label: p.name }]} />
    {p.coverImageUrl && <Image src={p.coverImageUrl} alt={`${p.name} cover`} width={1200} height={320} unoptimized={!p.coverImageUrl.startsWith('/api/media/')} className="max-h-64 w-full rounded-xl object-cover" />}
    <header className="flex flex-col gap-5 border-b border-border pb-8 sm:flex-row sm:items-start">
      <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-soft text-2xl font-semibold text-primary">{p.logoUrl ? <Image src={p.logoUrl} alt={`${p.name} logo`} width={80} height={80} unoptimized={!p.logoUrl.startsWith('/api/media/')} className="h-full w-full object-contain" /> : p.name.slice(0, 2).toUpperCase()}</span>
      <div className="min-w-0 flex-1"><div className="mb-2 flex flex-wrap gap-2">{p.categories.map((c) => <Link key={c.id} href={isProxy ? proxyTopicPath(c) : `/${directory}/categories/${c.slug}`} className="text-xs text-primary hover:underline">{c.name}</Link>)}</div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h1><p className="mt-3 max-w-3xl text-ink-muted">{p.tagline}</p><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-full border border-border px-3 py-1">{AVAILABILITY[p.availabilityStatus as keyof typeof AVAILABILITY]}</span>{p.featured && <span className="rounded-full bg-primary-soft px-3 py-1 text-primary">Featured</span>}<span className="px-1 py-1 text-ink-subtle">{p.lastReviewedAt ? `Reviewed ${p.lastReviewedAt.toLocaleDateString("en-GB")}` : "Current terms: confirm with the provider"}</span></div>
        {isProxy && <p className="mt-3 text-xs text-ink-subtle">Updated {p.updatedAt.toLocaleDateString("en-GB")} | <Link className="text-primary" href={`/proxies/compare?a=${p.id}`}>Compare this provider</Link> | <Link className="text-primary" href="/proxies/topics/proxy-setup">Setup guides</Link></p>}<div className="mt-5 flex flex-wrap gap-3">{applicationUrl && httpUrl.safeParse(applicationUrl).success && <a href={applicationUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-black">{isMarketplace ? "Seller registration" : "Apply on official site"} <ArrowRight className="h-4 w-4" /></a>}{p.officialUrl && httpUrl.safeParse(p.officialUrl).success && <a href={p.officialUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-2 rounded-full border border-border-strong px-5 py-2.5 text-sm">Official website <ExternalLink className="h-4 w-4" /></a>}</div>
      </div>
    </header>
    <FeaturedPlatformGuides guides={guides} platformId={p.id} />
    <div className="grid items-start gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24"><nav aria-label="On this page" className="flex flex-wrap gap-2 lg:flex-col"><span className="mb-1 w-full text-xs font-semibold uppercase tracking-wide text-ink-subtle">On this page</span>{blocks.filter((b) => b.content).map((b) => <a key={b.id} href={`#${b.id}`} className="rounded-md px-3 py-2 text-sm text-ink-muted hover:bg-surface hover:text-primary">{b.title}</a>)}{guides.length > 0 && <a href="#guides" className="px-3 py-2 text-sm text-ink-muted">Platform guides</a>}{faq.length > 0 && <a href="#faq" className="px-3 py-2 text-sm text-ink-muted">FAQs</a>}</nav><dl className="space-y-4 rounded-lg border border-border bg-surface p-4"><div><dt className="text-xs text-ink-subtle">{isMarketplace || isProxy ? "Category" : "Work type"}</dt><dd className="mt-1 text-sm">{isMarketplace || isProxy ? p.categories.map((c) => c.name).join(", ") : p.workType || "See official opportunities"}</dd></div><div><dt className="text-xs text-ink-subtle">{isProxy ? "Service locations" : "Countries / regions"}</dt><dd className="mt-1 text-sm">{p.countries.length ? p.countries.join(", ") : p.geoAvailability || "Not yet verified"}</dd></div></dl></aside>
      <div className="min-w-0 space-y-9">{blocks.map((block) => <Body key={block.id} {...block} />)}{!blocks.some((b) => b.content) && <p className="rounded-lg border border-border p-5 text-sm text-ink-muted">Detailed guidance is being prepared. Check the provider’s official information for current requirements and opportunities.</p>}
        <PlatformGuideSections guides={guides} heading={p.preparationHeading} platformId={p.id} />
        {faq.length > 0 && <section id="faq" className="scroll-mt-24 space-y-3"><h2 className="text-xl font-semibold">Frequently asked questions</h2>{faq.map((entry, index) => <details key={index} className="rounded-lg border border-border bg-surface p-4"><summary className="cursor-pointer text-sm font-medium">{entry.q}</summary><p className="mt-3 whitespace-pre-wrap text-sm text-ink-muted">{entry.a}</p></details>)}</section>}
      </div>
    </div>
    {related.length > 0 && <section className="space-y-4 border-t border-border pt-8"><h2 className="text-xl font-semibold">Explore related platforms</h2><RemoteCardGrid platforms={related} basePath={`/${directory}`} /></section>}
    <p className="text-xs leading-relaxed text-ink-subtle">{isProxy ? "Independent educational comparison. Confirm current pricing, sourcing consent, features and terms with the provider. No proxy guarantees privacy or performance. Use only for authorized activity." : isMarketplace ? "Independent educational guidance. Confirm current seller eligibility, fees, permitted products and terms with the official provider. Sales and profitability are not guaranteed." : "This is an independent educational profile, not a job offer. Verify terms with the official provider. Use accurate information, your own documents and official application or support processes. Assessment resources teach preparation; tutoring and editing resources support learning."}</p>
  </Container>;
}
