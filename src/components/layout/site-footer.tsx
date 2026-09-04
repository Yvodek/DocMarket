import Link from "next/link";
import { Compass, Mail } from "lucide-react";
import { brand } from "@/lib/config/brand";
import { getMegaMenuSections } from "@/lib/sections";
import { getSiteSettings } from "@/lib/site-settings";
import { Container } from "@/components/ui/container";
import { ContactButtons } from "@/components/layout/contact-buttons";

export async function SiteFooter() {
  const [sections, settings] = await Promise.all([
    getMegaMenuSections(),
    getSiteSettings(),
  ]);
  const year = new Date().getFullYear();
  const contactEmail = settings.contactEmail;

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid grid-cols-2 gap-10 py-14 lg:grid-cols-4">
        <div className="col-span-2 flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2 font-display font-semibold text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-black">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-lg">{brand.logoText}</span>
          </Link>
          <p className="max-w-sm text-sm text-ink-muted">{brand.description}</p>
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-2 text-sm text-ink-muted hover:text-ink"
            >
              <Mail className="h-4 w-4" /> {contactEmail}
            </a>
          )}
          <ContactButtons
            telegramUrl={settings.telegramUrl}
            whatsappUrl={settings.whatsappUrl}
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">Sections</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            {sections.slice(0, 7).map((s) => (
              <li key={s.slug}>
                <Link href={s.path} className="text-sm text-ink-muted hover:text-ink">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">Platform</h3>
          <ul className="mt-4 flex flex-col gap-2.5">
            <li><Link href="/guides" className="text-sm text-ink-muted hover:text-ink">Guides</Link></li>
            <li><Link href="/classes" className="text-sm text-ink-muted hover:text-ink">Classes</Link></li>
            <li><Link href="/resources" className="text-sm text-ink-muted hover:text-ink">Resources</Link></li>
            <li><Link href="/search" className="text-sm text-ink-muted hover:text-ink">Search</Link></li>
            <li><Link href="/my-bookings" className="text-sm text-ink-muted hover:text-ink">My bookings</Link></li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-border py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-ink-subtle sm:flex-row">
          <p>© {year} {brand.company.legalName}. All rights reserved.</p>
          <p>Educational guidance only — always verify with official sources.</p>
        </Container>
      </div>
    </footer>
  );
}
