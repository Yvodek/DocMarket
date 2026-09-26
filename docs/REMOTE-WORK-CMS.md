# Remote Work directory

## Audit and architecture

DocMarket uses Next.js 16 App Router, React 19, Tailwind 4, PostgreSQL and Prisma 7. Existing `Section`, `GuideCategory`, `Platform` and `Guide` models, role-checked admin actions, opaque sessions, audit logging, safe Markdown, media validation/storage, dynamic routes, breadcrumbs and SEO helpers are reused.

The old Remote Work page displayed generic platform cards and guide blocks. Its platform editor lacked directory taxonomy, detailed application/payment information and filters. No replacement authentication, upload service or parallel CMS was introduced.

## Database migration

`20260923143000_remote_work_directory` is additive. It adds directory fields to existing categories and platforms, landing-page settings to Section, and many-to-many category/platform/guide associations. Existing singular guide links remain supported. Indexes cover publication, section/order, featured platforms and array filters. No existing content is deleted.

Apply on another environment with `npx prisma migrate deploy`, then `npx prisma generate`. Back up the database before production migrations using the deployment's existing backup procedure. The migration retains existing data; removing new columns would discard only the newly entered directory fields and should not be used as a rollback without an export.

Run `npm run db:seed:remote` to add the catalog to an already configured site. The standard seed also calls the same implementation. Seed reruns preserve editorial changes, publication state and existing category assignments. Platforms used in several requested categories share one profile.

## Public routes

- `/remote-work`: search, filters, categories, featured/popular platforms, work types, recent guides and editable call to action.
- `/remote-work/categories/[slug]`: category copy, media, filtered platforms and related guides.
- `/remote-work/[platform]`: the same reusable profile template for every platform.
- `/guides/[slug]`: existing guide template, now supporting additional platform/category associations.

Directory results are paginated at 18 profiles. Public queries require published platforms, active sections and an active directory category when directory categories are assigned. A platform with multiple categories remains visible if at least one is active. Legacy uncategorized Remote Work profiles are preserved. Draft and unpublished profiles return the not-found page.

## Admin workflow

Open `/admin/remote-work` for counts and links to categories, platforms, guides and landing-page content.

1. Create a category under **Categories**. Enter its slug, description, images, display order and SEO. Check **Published** when ready.
2. Use **Add platform**. Select categories, upload a logo/cover, and enter the relevant links and information. Leave unverified details blank. Save as a draft.
3. Fill the ordinary question/answer fields to add FAQs. Use the guide editor for application, preparation or payment guides. Assign a primary platform and/or additional platforms and categories, or link guides from the platform editor. Shared platforms can be linked through their directory categories. Body editors provide formatting buttons, preview, and an image uploader with an image-description field.
4. Publishing is restricted to roles with `content.publish`. Application availability is a separate field and does not control publication.
5. Feature and order profiles from the editor. Duplicate a profile as a draft from its list actions.
6. Saving invalidates public pages. New requests or refreshes see the latest content without builds or deployments.
7. Unlink content before deleting categories/platforms to prevent accidental loss. Unpublishing is available when deletion is unnecessary.

Landing-page headings, copy and call-to-action link are editable at `/admin/remote-work/landing`. Section navigation and SEO use the existing section editor.

## Editorial seed

The 15 requested categories and 107 unique platform names are seeded. Unknown official/application links, payment policies, eligibility and countries are deliberately left blank. New profiles are drafts pending editorial review; existing profiles retain their state. Seeding is not a verification of current hiring or platform terms.

The first run created 105 draft profiles and linked two existing profiles. A second run created no profiles or associations. The full initial name list is in `prisma/remote-work-seed.ts`; it is imported by the seed command only, never by public components. The categories are AI Training & Data Annotation; Surveys & Market Research; Chat & Content Moderation; Academic Writing, Editing & Research; Freelancing; Remote Jobs; Software & Tech Work; Customer Support & Virtual Assistance; Transcription, Captioning & Translation; User Testing & Product Research; Gaming & App Testing; Creative & Digital Content; Online Teaching & Tutoring; E-commerce & Online Selling; and Social Media & Content Creation.

Academic resources support tutoring, editing, proofreading and research assistance. Assessments cover preparation, not answer keys. Verification/account help uses legitimate documents and official support processes.

## SEO and security

Category/platform metadata supports titles, descriptions, canonical URLs, Open Graph fields and social images. Platform pages include breadcrumbs, WebPage/Organization and FAQ structured data. Published category pages are included in the sitemap.

All mutations reuse server-side permission checks and audit records. URL validation accepts HTTP(S), rejects executable and credential-bearing URLs, and permits the local media route for uploaded images. Rich text uses the existing escaped Markdown renderer; raw HTML is not accepted. Uploads reuse authenticated file-size, extension and magic-byte checks. No public write API was added.

## Checks

- `npm run test:remote:unit`: URL, FAQ, publication-default, upload and rich-text validation.
- `npm run test:remote:e2e`: local-browser admin-to-public acceptance test with temporary fixtures, including upload, publication, rename, unpublish, category placement, linked guide and responsive viewport checks.
- `npx tsc --noEmit` and `npm run lint`.

The browser suite uses the installed Chrome browser and a running local server on port 3000. It refuses a non-local database and removes only its own fixture records and uploaded files. Screenshots are written under ignored `test-results/`.

Set `PLAYWRIGHT_BASE_URL` to test a different local port. The full acceptance suite also passed against `next start` on port 3001, covering create/edit/delete, draft visibility, publish/unpublish, category creation/rename/placement, logo and inline-image uploads, multi-category guide associations, duplicate-as-draft, SEO, filters, permissions and public/admin viewport checks. Public pages were checked at 390, 768, 1280 and 1440 pixels. The tests wait for saves to complete before inspecting public pages; an old success banner alone does not prove a subsequent save has completed.

Validation on 2026-09-23: production build passed; eight content/security unit tests passed; browser acceptance passed; database migrations are up to date; lint has no errors and one pre-existing unused-parameter warning in `src/lib/storage/local.ts`. Local screenshot review completed. The optional 21st review was blocked by automatic approval review because it could disclose source files to an external service; no external code review was performed.

## Main implementation files

- `prisma/schema.prisma`, `prisma/migrations/20260923143000_remote_work_directory/migration.sql`: additive schema and relationships.
- `prisma/remote-work-seed.ts`, `scripts/seed-remote-work.ts`: initial catalog and safe reruns.
- `src/lib/remote-work.ts`, `src/lib/remote-work-config.ts`: public queries, filters, validation and landing defaults.
- `src/components/site/remote-directory.tsx`, `src/app/(site)/remote-work/`: reusable public directory, category and platform templates.
- `src/app/admin/(protected)/remote-work/`: dashboard, category management and landing editor.
- `src/components/admin/platform-directory-fields.tsx`, `remote-category-form.tsx`, `guide-form.tsx`, `faq-field.tsx`, `markdown-field.tsx`: no-code content forms.
- Existing platform/guide actions and admin queries: extended for the directory, publishing, duplication and relationships.
- `src/app/sitemap.ts`, `src/lib/content.ts`: sitemap, search and shared-content integration.
- `tests/remote-work.spec.ts`, `scripts/remote-work.test.ts`: browser acceptance and validation checks.

Video embedding is not introduced; editors can link to approved external videos. Uploaded local profile/category images use Next image optimization; external image URLs and inline guide images retain their source size and lazy loading. Existing rate limiting is per application instance. Editors must review and publish the new draft profiles before visitors can see them. Changes appear on the next request or refresh, not as a live push to an already open page. The general site layouts and other sections remain outside this Remote Work replacement.
