# Marketplace CMS update

The existing Section, GuideCategory, Platform and Guide models and admin tools are reused. No separate authentication, media storage, guide engine or platform database was introduced. Marketplace and Remote Work share the profile presentation component, while seller-specific content is stored separately from job-application information.

## What is editable

Open `/admin/marketplace` to manage:

- Marketplace platforms through the existing platform editor: description, official website, seller registration URL, countries, requirements, verification, product types, setup, listings, payment methods, fees, shipping, returns, advertising, guides, FAQs, images, SEO, ordering, featured state and publication.
- Marketplace categories, product niches, advertising resources and product-research resources: create, edit, reorder, feature, publish/unpublish, upload images, link guides and edit SEO.
- Niche research: examples, customer, demand, competition, startup costs, margin assumptions, repeat purchases, seasonality, shipping, advertising and evidence.
- Guides through the existing guide editor, including images, FAQs, SEO, publication, platform/category associations and display order in Marketplace topic/profile lists.
- Landing-page headings, introduction and call to action.

Unlink associated platforms/guides before deleting a category or resource. Unpublishing is available without deleting content. Saving affects the next request or refresh; there is no live push to an already open page. Layout and application behavior remain developer-managed.

## Routes

- `/marketplace`: categories, marketplace search/filtering, featured marketplaces, niches, research, advertising and latest guides.
- `/marketplace/[platform]`: dynamic seller profile.
- `/marketplace/categories/[slug]`: platforms within a category.
- `/marketplace/niches` and `/marketplace/niches/[slug]`: product research profiles.
- `/marketplace/advertising` and `/marketplace/advertising/[slug]`: advertising resources and assigned guides.
- `/marketplace/research` and `/marketplace/research/[slug]`: product-research resources.
- `/guides/[slug]`: existing reusable guide template.
- `/admin/marketplace`, `/admin/marketplace/categories`, `/admin/marketplace/categories/[id]`, `/admin/marketplace/landing`: admin entry points. The category list's type filter selects categories, niches, advertising or research.

## Catalog and editorial limits

The eight requested categories and all 49 unique platform names are seeded. Repeated names share one profile across appropriate categories. The first run created 41 new draft profiles and linked eight existing profiles. Existing editorial content and publication states were retained. New profiles need researched information and publication before appearing publicly; no unsupported countries, fees, registration links or acceptance promises were invented.

The ten product niches are published as research starting points, with illustrative products and customer hypotheses. Demand, competition, costs and profitability are not rated as established facts. Editors should add dated evidence before making commercial claims.

Eight advertising resources have editable starter campaign-preparation guides. One additional guide explains CPM, CTR, CPC, conversion rate, CPA, ROAS, add-to-cart rate and purchase rate, including denominator/attribution caveats and an illustrative arithmetic example. One product-research guide covers customer evidence, competition, costs and a small pilot. This is ten new guides in total. The guides teach planning; they do not claim to reproduce every current provider interface. Official source links are stored in their editable content.

Sources reviewed for these educational starting points include [Google CTR](https://support.google.com/google-ads/answer/2615875?hl=en), [Google average CPC](https://support.google.com/google-ads/answer/14074?hl=en), [Google conversion rate](https://support.google.com/google-ads/answer/2684489?hl=en), [Pinterest advertising](https://business.pinterest.com/advertise/), [TikTok Creative Center](https://ads.tiktok.com/business/creativecenter/), [Amazon Ads](https://advertising.amazon.com/), [eBay advertising](https://www.ebay.com/sellercenter/growth/ebay-advertising), and [SBA business planning](https://www.sba.gov/counseling/plan-your-business/). Meta redirected to login and Etsy help content could not be retrieved; their starter guides use general preparation guidance and direct readers to official support rather than asserting current platform-specific settings.

Old Marketplace navigation categories are hidden, with their content retained. The existing Product Research category is reused and promoted into the research area. Seed reruns preserve editorial changes and do not duplicate linked platforms. Renaming both an original seeded name and its slug removes the seed's matching identifiers; the seed is an installation utility, not an ongoing synchronization service.

## Database and files

Two additive migrations add `GuideCategory.directoryType` and `details`, `Platform.marketplaceDetails`, and `Guide.displayOrder`. Existing platform/category/guide many-to-many relationships provide the associations. No existing content tables or records are removed.

Main files:

- `prisma/marketplace-seed.ts`, `scripts/seed-marketplace.ts`: requested catalog and starter content.
- `src/lib/marketplace.ts`, `marketplace-config.ts`: publication-aware queries, validation and configuration.
- `src/components/site/marketplace-directory.tsx`, `marketplace-topic-page.tsx`, `platform-profile.tsx`: responsive public templates.
- `src/app/(site)/marketplace/`, `src/app/admin/(protected)/marketplace/`: public/admin routes and protected actions.
- Existing category, platform, guide, image and Markdown form components: extended rather than replaced.
- `src/app/sitemap.ts`, shared content queries and directory-link helper: SEO visibility and shared-profile navigation.
- `tests/marketplace.spec.ts`, `scripts/marketplace.test.ts`: browser acceptance and validation tests.

## Security and performance

All writes use existing role checks and audit logs. Publication and active-category filters guard public queries; unpublished items return 404. URLs, lengths, category types, associations and display order are validated on the server. Rich content uses the existing escaped Markdown renderer and authenticated, validated media uploads. Published profiles/resources receive dynamic metadata, canonical/Open Graph fields, breadcrumbs and sitemap entries. Local uploaded images use Next image optimization.

Marketplace results use database pagination (18 per page). Public guide lists are bounded; directory resources are paginated in their browse views. Guide display order applies to topic/profile lists, while the homepage shows the newest guides.

## Run and verify

```text
npx prisma migrate deploy
npx prisma generate
npm run db:seed:marketplace
npm run test:marketplace:unit
npm run test:marketplace:e2e
npm run test:remote:e2e
npm run build
npm run lint
```

Browser tests require installed Chrome, a running server and a local database. Set `PLAYWRIGHT_BASE_URL` for a different local port. Tests create a temporary admin, perform actual editor operations and remove their own data/uploads afterward.

Acceptance covers a new marketplace, a new niche and a new advertising resource/guide becoming visible automatically after publication; editing, unpublishing, deletion, SEO, search, filters, uploads, featured content, ordering and mobile/tablet/desktop overflow checks. Remote Work is regression-tested because its profile component is shared. Screenshots are local under ignored `test-results/`. External 21st source-code review remains unavailable under the earlier approval restriction; review uses local browser checks and screenshots.

Verified on 2026-09-24: production build passed; all 13 combined content/validation tests passed; the Marketplace acceptance test and Remote Work regression test passed against the production server. Lint reported no errors and one existing unused-parameter warning in `src/lib/storage/local.ts`. All migrations are applied. Seed reruns created no duplicate platforms or associations. Temporary test admins, content and uploads were removed. The public Marketplace route returned HTTP 200.
