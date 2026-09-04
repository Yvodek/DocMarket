/**
 * Canonical public origin for the site, used for absolute URLs in
 * metadata, sitemap, robots and JSON-LD. Set NEXT_PUBLIC_SITE_URL in
 * production (no trailing slash).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
