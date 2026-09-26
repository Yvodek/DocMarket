// These paths belong to application pages, not editable content sections.
const RESERVED = new Set([
  "admin", "api", "search", "guides", "classes", "resources", "bookings",
  "my-bookings", "r", "about", "contact", "privacy", "terms", "disclaimer",
  "refund-policy", "sitemap.xml", "robots.txt", "favicon.ico", "_next",
]);

export function sectionSlugProblem(slug: string): string | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 80) {
    return "Use a URL name of up to 80 lowercase letters, numbers and single hyphens.";
  }
  if (RESERVED.has(slug)) return "That URL is reserved for a built-in site page. Choose another.";
  return null;
}
