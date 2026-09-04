import { getSiteSettings } from "@/lib/site-settings";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ContactWidget } from "@/components/layout/contact-buttons";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ContactWidget
        telegramUrl={settings.telegramUrl}
        whatsappUrl={settings.whatsappUrl}
      />
    </div>
  );
}
