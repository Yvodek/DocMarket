# DocMarket

A digital navigation and training platform with guides, resource directories,
guest class bookings, and a no-code content dashboard. The existing document
marketplace and secure delivery features are retained.

See [Remote Work CMS](docs/REMOTE-WORK-CMS.md) for its directory architecture,
admin workflow, migration, seed catalog and verification results, and
[Marketplace CMS](docs/MARKETPLACE-CMS.md) for marketplace platforms, product
niches and advertising resources, and [Admin content management](docs/ADMIN-CONTENT.md)
for site-wide editing limits.

## Stack

- **Next.js 16** (App Router) · React 19 · TypeScript · Tailwind CSS v4
- **PostgreSQL** via **Prisma 7** (driver adapter)
- **File storage** behind an abstraction: a local-disk driver for
  development, an S3-compatible driver (AWS S3 / Cloudflare R2 / MinIO /
  Supabase Storage) for production — `src/lib/storage/`
- **Payments**: provider abstraction with M-Pesa (Daraja STK push) and a
  dev "manual" provider — `src/lib/payments/`

## Getting started

```bash
npm install
cp .env.example .env          # then fill in DATABASE_URL etc.
npm run db:start              # start local Postgres (Windows pg_ctl)
npm run db:migrate            # apply migrations
npm run db:seed               # categories + demo documents
npm run demo:files            # give demo docs real placeholder files
npm run admin:create          # create the first admin (reads ADMIN_BOOTSTRAP_* from .env)
npm run dev
```

- Storefront: <http://localhost:3000>
- Admin dashboard: <http://localhost:3000/admin>

## Admin dashboard

`/admin` — sign in with the account from `npm run admin:create`.

- **Dashboard** — revenue, orders, customers, best sellers, downloads
- **Documents** — add / edit / publish / hide / archive / delete /
  duplicate, cover + download-file uploads, versioning with change notes,
  pricing and sale price, access policy and download limits, SEO, bulk
  actions, per-document performance stats, **CSV import**
  - **Automatic previews** — preview page images are rendered from the
    PDF on upload (`mupdf`); optionally upload a curated preview PDF
  - **Watermarking** — turn it on per document and every buyer's PDF is
    stamped with their name, order number and date (`pdf-lib`); the
    master file is never modified
- **Categories** — add / edit / reorder / subcategories / images / SEO
- **Orders** — detail, resend access email, revoke / restore access,
  reset download count, extend access, mark refunded
- **Customers** — read-only profiles and purchase history (no customer
  accounts — records are created automatically at checkout)
- **Reviews** — moderate verified-purchase reviews (approve / hide / delete)
- **Coupons** — discount codes applied at checkout (%/fixed, dates,
  usage limits, min order, category scope)
- **Promotions** — scheduled automatic sales, no code needed
- **Homepage** — edit the hero and turn on/off, reorder and retitle the
  storefront sections; hand-pick featured documents
- **Analytics** — revenue trend, conversion funnel, top documents,
  most-viewed and most-wishlisted, revenue by category
- **Media** — image library: upload, reuse, alt text, delete
- **Automations** — expire dead orders, chase abandoned checkouts, ask
  for reviews (run by `/api/cron/[task]` on a schedule)
- **Activity** — audit log of every consequential admin action
- **Team** — invite staff, assign roles, reset passwords, force sign-out
- **Settings** — store details and document defaults

Roles (`SUPER_ADMIN`, `PRODUCT_MANAGER`, `ORDER_MANAGER`,
`MARKETING_MANAGER`, `SUPPORT`) are enforced on the server in every page,
Server Action and Route Handler. Invited admins get a one-time password
and must set their own on first sign-in.

## Payments

A `PaymentProvider` abstraction with three implementations:

- **manual** — dev only, simulate success/failure from the order page
- **mpesa** — Safaricom Daraja STK push (`PAYMENT_PROVIDER=mpesa`)
- **stripe** — card payments via Stripe Checkout (set `STRIPE_SECRET_KEY`
  + `STRIPE_WEBHOOK_SECRET`; "Card" then appears at checkout)

Payment is only ever confirmed by a verified webhook / server-side check,
never a success page. `fulfillPayment()` is the single idempotent path
that marks an order paid and grants access.

## Scheduling automations

Point any scheduler at the cron endpoint every 15–60 minutes:

```
curl -H "Authorization: Bearer $CRON_SECRET" https://your-site/api/cron/all
```

## Secure delivery

Purchased files live under `private/` in storage and are never served by
a public URL. Every read goes through `/api/access/[token]`, which
re-verifies the token, order payment, expiry and download limit on each
request, streams the file, and records the download. Guests re-find their
purchases at `/my-purchases` via an emailed, expiring magic link.

## Switching to cloud storage

```
STORAGE_DRIVER=s3
S3_ENDPOINT=...      S3_BUCKET=...      S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...   S3_PUBLIC_BASE_URL=...
npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

No application code changes — every call site goes through the
`StorageDriver` interface.

Proxy content administration: [Proxies CMS](docs/PROXIES-CMS.md).
