import { ContactHelpTrigger } from "./contact-buttons";
import Link from "next/link";
import { Compass } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";
import { getMegaMenuSections } from "@/lib/sections";
import { SectionIcon } from "@/lib/section-icons";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/layout/search-bar";
import { MobileNav } from "@/components/layout/mobile-nav";

export async function SiteHeader() {
  const [sections, settings] = await Promise.all([getMegaMenuSections(), getSiteSettings()]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-display text-lg font-semibold text-ink"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-black">
            <Compass className="h-5 w-5" />
          </span>
          {settings.siteName}
        </Link>

        {/* Desktop: mega-menu trigger + quick links */}
        <nav className="hidden items-center gap-1 lg:flex">
          <div className="group relative">
            <button className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Explore
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
            <div className="invisible absolute left-1/2 top-full z-50 w-[640px] -translate-x-1/2 pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface p-3 shadow-card-hover">
                {sections.map((s) => {
                  return (
                    <Link
                      key={s.slug}
                      href={s.path}
                      className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-white/[.04]"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                        <SectionIcon slug={s.slug} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink">{s.name}</span>
                        <span className="block truncate text-xs text-ink-subtle">
                          {s.tagline ??
                            `${s.guideCount + s.platformCount} resources`}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <Link href="/guides" className="rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink">Guides</Link>
          <Link href="/classes" className="rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink">Classes</Link>
          <Link href="/resources" className="rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:text-ink">Resources</Link>
          <ContactHelpTrigger />
        </nav>

        <div className="hidden max-w-xs flex-1 md:flex lg:max-w-sm">
          <SearchBar />
        </div>

        <div className="hidden lg:block">
          <Link
            href="/classes"
            className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-black transition-colors hover:bg-primary-hover"
          >
            Book a class
          </Link>
        </div>

        <MobileNav sections={sections} />
      </Container>
    </header>
  );
}
