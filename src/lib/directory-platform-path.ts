// Shared profiles can remain published in one directory after being hidden
// in the other. Link to a directory where an active category makes them visible.
export function directoryPlatformPath(platform: { slug: string; section: { slug: string }; categories: { section: { slug: string } | null }[] }) {
  const source = platform.section.slug;
  const scopes = platform.categories.map((c) => c.section?.slug);
  const directory = scopes.includes(source) || !["remote-work", "marketplace"].includes(source)
    ? source : scopes.includes("marketplace") ? "marketplace" : scopes.includes("remote-work") ? "remote-work" : source;
  return `/${directory}/${platform.slug}`;
}
