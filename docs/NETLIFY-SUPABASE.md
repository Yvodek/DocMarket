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

Focused local checks: `node --import tsx --test scripts/deployment.test.ts`.

Dependency review during deployment preparation upgraded Next.js to 16.3.6 to
address the reported critical advisory. npm still reported six high-severity
entries in other dependencies; those require separate applicability review.
Do not use `npm audit fix --force`, which proposes an incompatible Prisma downgrade.
