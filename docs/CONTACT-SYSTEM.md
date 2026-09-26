# WhatsApp and Telegram contact system

Open **Admin → Settings → WhatsApp & Telegram**. Enter a complete HTTPS chat or channel URL, enable that channel, and click **Save settings**. No deployment or code change is needed. Saved changes appear on subsequent public requests/refreshes; already-open visitor tabs are not pushed updates.

Both URLs start blank. An empty, invalid, or disabled channel never renders a public link. With no available channels, the floating widget, header control, and inline contact sections disappear.

The homepage callout's position is managed in **Homepage Manager → Homepage sections → Join our channels**. It uses the same channel settings and is not duplicated by the global layout.

The editor controls channel names, button labels, panel message/description, floating label, section title/description, and placements. Homepage, header, and footer placements are enabled by default; extra section and guide/resource callouts are optional. The floating switch controls only the floating trigger: the header can still open the panel independently.

The shared public layout owns the widget, preserving access across client navigation. Section placements use active CMS section slugs. Guide/resource placements cover guide detail pages and content underneath section paths. The mobile control respects safe-area insets, reserves bottom-page space, and hides while a visitor types in an input. The panel supports Escape, a close button, outside-click dismissal, and focus return.

Configuration is stored in `Settings.contactConfig`; URLs use the existing `whatsappUrl` and `telegramUrl` columns. Admin save actions require `settings.manage`, validate copy and official HTTPS channel hosts, write an audit event, and invalidate the public layout. Public rendering also validates URLs. There are no embedded messaging SDKs or automatic messages.

Deploy the database migration before the application: `prisma migrate deploy`, then `prisma generate` and the usual production build.

Verification: `playwright test tests/contact.spec.ts` against a local database and running app. The test uses the real admin form, checks visibility, validation, immediate publication, placements, keyboard dismissal, and mobile layout. It restores the previous contact settings and removes its temporary administrator. Sample test destinations are never contacted.
