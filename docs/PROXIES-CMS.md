# Proxies CMS

Open /admin/proxies to manage providers, proxy types, use cases, learning topics and landing-page copy. This uses the existing Platform, GuideCategory and Guide editors, permissions, uploads, audit log and publication workflow.

## Provider workflow

1. Choose Add provider. Set name, slug, official URL and at least one proxy type.
2. Enter overview, logo, cover image, countries/regions, reviewed date and SEO.
3. Expand Proxy provider details & comparison for pricing model, bandwidth, rotation, sticky sessions, authentication, API, speed evidence, features, limitations, sources and setup guidance. Add FAQs and linked guides.
4. Save a draft, review, and publish. The reusable /proxies/[slug] page, provider search and comparison selector update on the next request.

Comparison entries are the published provider and type records themselves; there is no second copy to maintain. Unverified fields are labeled accordingly. Publishing a provider also requires an active section and at least one published proxy type. Hidden providers are excluded from search, comparisons and the sitemap.

## Types, use cases and topics

Choose the relevant list in /admin/proxies. Add/edit names, URL names, descriptions, images, SEO, order, featured status and linked guides. Types also expose comparison fields. Unpublish to hide an item. To delete it, first move or unlink associated providers and guides; the editor protects linked content from accidental removal.

Use the existing guide editor with the Proxies section and an appropriate primary category. Guides support drafts, review, publication, ordering, images, FAQs, SEO, and related provider/category links. Existing guide scheduling also applies. Provider/type/topic publication is manual.

## Seed and review

Run migrations, generate Prisma Client, then npm run db:seed:proxies. The seed is additive and never overwrites an existing editorial record. It adds 11 proxy types, 13 use cases, 8 learning topics, 31 educational guides and 11 provider records. Ten providers have limited official-site product reviews dated 25 September 2026; pricing/performance claims remain blank. NetNut stays a draft because current product information could not be verified. Verify operating status and official sources before publishing it. Provider logos can be uploaded by the administrator; no unlicensed logo files were copied.

These are educational resources for authorized activity. No proxy execution service, credential collector or server-side URL checker was added. Free-proxy guidance warns against sensitive traffic, and residential guidance calls for informed device-owner consent.

## Validation

Run npm run test:proxies:e2e against a local running site/database. The browser test creates a temporary admin and uses the actual editor to create, edit, publish and delete a provider, type, use case and guide. It verifies logo upload, SEO, comparison updates, search visibility, type unpublishing, sitemap exclusion and responsive page widths. Fixtures are removed afterward.

Public routes: /proxies, /proxies/providers, /proxies/compare, /proxies/[provider], /proxies/types/[slug], /proxies/use-cases/[slug], /proxies/topics/[slug].
