import { revalidatePath } from "next/cache";

// Called after admin changes so the public site reflects them right away.
// Public pages are request-time dynamic, so these are mostly a safety net
// for any future caching - but they keep "publish -> live" explicit.

export function revalidateGuide(slug?: string | null, sectionSlug?: string | null) {
  revalidatePath("/", "layout");
  revalidatePath("/guides");
  if (slug) revalidatePath(`/guides/${slug}`);
  if (sectionSlug) revalidatePath(`/${sectionSlug}`);
}

export function revalidatePlatform(sectionSlug: string, slug?: string | null) {
  revalidatePath("/", "layout");
  revalidatePath(`/${sectionSlug}`);
  if (slug) revalidatePath(`/${sectionSlug}/${slug}`);
}

export function revalidateSection(slug?: string | null) {
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/${slug}`);
}

export function revalidateClasses(slug?: string | null) {
  revalidatePath("/", "layout");
  revalidatePath("/classes");
  if (slug) revalidatePath(`/classes/${slug}`);
}

export function revalidateResources() {
  revalidatePath("/", "layout");
  revalidatePath("/resources");
  revalidatePath("/withdrawals");
  revalidatePath("/escrow");
  revalidatePath("/proxies");
}

export function revalidateHome() {
  revalidatePath("/", "layout");
}
