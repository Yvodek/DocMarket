# Netlify and Supabase deployment

Netlify builds `master` with `npm run build`, publishes `.next`, and selects its
Next.js adapter automatically. `netlify.toml` selects Node 22. Do not configure a
static export: the admin portal, search, and bookings require server execution.

## Database

- `DATABASE_URL`: Supabase transaction pooler, port 6543.
- `DIRECT_URL`: session pooler, port 5432, for migration commands only.
- `DATABASE_SSL_CA`: trusted PEM certificate downloaded from Supabase. Escaped
  `\n` is supported. Runtime connections verify certificates and hostnames.
- Local `.env` continues to point at the local database. `.env.supabase` is a
  separate Git-ignored deployment file, not automatically loaded by Next.js.
- Run `prisma migrate deploy` explicitly with the production environment and
  trusted certificate configured. Never run reset or development migrations
  against production. Do not run migrations on every deploy-preview build.
- Apply `scripts/supabase-lockdown.sql` on this dedicated project after schema
  updates. The app uses server-side PostgreSQL access; anonymous/authenticated
  Supabase Data API clients should not access its tables.

## Private storage

Create a private `docmarket` bucket. Generate credentials under Supabase Storage's
S3 configuration. Configure these server-only variables in Netlify:

```
STORAGE_DRIVER=s3
S3_BUCKET=docmarket
S3_ENDPOINT=<copy from Supabase S3 configuration>
S3_REGION=<copy from Supabase S3 configuration>
S3_ACCESS_KEY_ID=<private access key>
S3_SECRET_ACCESS_KEY=<private secret>
S3_FORCE_PATH_STYLE=true
S3_PUBLIC_BASE_URL=
```

Keep `S3_PUBLIC_BASE_URL` blank. The existing `/api/media/public/...` route serves
public images from the private bucket; other keys are refused. Private download
flows use access checks and temporary signed URLs. Never make the bucket public
just to display images. Existing local files need a separate upload transfer.

## Before launch

Set `NEXT_PUBLIC_SITE_URL` to the assigned HTTPS site URL and provide a fresh
`ADMIN_SESSION_SECRET`. Create the production administrator separately; local
sessions and credentials are not included in the CMS content transfer. Configure
real payment and email services before advertising those workflows as operational.
Test admin sign-in, published-content visibility, search, upload/download, and
booking/payment behavior on the deployed site. Keep production credentials out
of untrusted deploy previews.

The initial database transfer included CMS content, classes/sessions and site
settings. It excluded admins, admin sessions, bookings, payments, audit logs,
analytics and notifications. All imported public-schema tables have RLS enabled,
and grants to `anon` and `authenticated` were revoked.

Focused local checks: `node --conditions=react-server --import tsx --test scripts/deployment.test.ts`.

## Secret scanning

Keep Netlify secret scanning enabled. Mark database connection strings, the admin
session signing secret, storage credentials, and payment/email API secrets as
secret values. The bucket name, region, endpoint, and public CA certificate are
configuration, not credentials; do not mark those as containing secret values.
In particular, a bucket name matching the project name naturally appears in
package metadata and branding. The CA certificate contains only a public key.

Keep runtime credentials scoped to Functions where the plan supports scopes.
They are not needed to prerender this site's static pages. Never put secret values
in `next.config.ts`'s `env` option or prefix them with `NEXT_PUBLIC_`.
Server-only markers make accidental client imports fail the build. The proxy
imports only the shared cookie-name constant, not the session/database module.
Dotenv files are excluded from tracing; `.netlify` and build caches are Git-ignored.
Turbopack's persistent filesystem caches are disabled for builds and development:
verification found environment secrets serialized into their binary `.sst` files.
The prebuild/predev step deletes only the known disposable Turbopack cache paths,
including copies restored under `.netlify`, so stale credentials cannot persist.

After building with deployment environment values, run `npm run verify:secrets`.
This checks tracked/unignored source and all existing `.next`/`.netlify` files for
actual credential values, including escaped representations and URL passwords.
It reports names and paths only, never values, and fails on a match. It does not
exempt credentials from Netlify's scanner. A local Next.js build does not generate
Netlify's function bundles: the Netlify build must pass its own scan as well.
After applying the fix, use Netlify's clear-cache redeploy to discard older bundles.

Dependency review during deployment preparation upgraded Next.js to 16.3.6 to
address the reported critical advisory. npm still reported six high-severity
entries in other dependencies; those require separate applicability review.
Do not use `npm audit fix --force`, which proposes an incompatible Prisma downgrade.
