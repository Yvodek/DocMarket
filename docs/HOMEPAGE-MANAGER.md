# Homepage Manager

Open **Admin → Homepage Manager** (`/admin/homepage`). Access requires the existing `settings.manage` permission (Super Admin).

## Pin content

1. Click **Pin to homepage** and choose a homepage section.
2. Choose Platform, Guide, Resource, Class, or Announcement/custom opportunity. Search existing content by name, then select it. Only public content is selectable.
3. Optionally override its title, description, image, or destination. Blank overrides inherit the source content. Images use the existing media uploader. Set the CTA text and priority; lower numbers appear first.
4. Enable **Active** and **Published on homepage**, then save. Leave publication unchecked to save a draft.

Announcements require a title and destination. Existing opportunities can be linked as platforms, guides, or resources; the manager does not invent a separate opportunity database.

Pinning, editing overrides, and unpinning do not modify the original content. Unpublishing or hiding the source prevents its pin from appearing publicly. Deleting the source removes its pins through database relationships.

## Order and schedule

Drag pins or use the Up/Down buttons, then **Save priority order**. Equal priorities use creation order, then ID, for deterministic ordering.

Dates are optional. The editor uses your device's timezone and stores UTC. The list shows UTC. A pin is eligible when its start time has arrived and its end time has not arrived. Leave both blank to pin indefinitely. Expired pins stay in the manager for review; use **Unpin** to remove them.

Schedules are evaluated on each homepage request, without a cron job. Already-open visitor tabs do not receive pushed updates.

## Homepage sections

Edit the hero title, description, search examples, and buttons. Blank search examples use current CMS category names.

Enable, disable, rename, add, remove, and reorder sections. Choose each content source, item limit, and presentation: large lead feature plus cards, card grid, or manual carousel. Carousels support touch scrolling and previous/next controls, with no autoplay.

Content sections display their eligible pins in priority order. If none are eligible, they use the appropriate published recent/popular content. Pins beyond a section's item limit remain saved but are not displayed. Unpin items before removing their section or converting it to a non-content section.

**Join our channels** uses the shared WhatsApp/Telegram configuration in Settings. It remains hidden when no channel is enabled with a valid URL, or homepage contact placement is disabled there. Its order is now managed here; there is no duplicate homepage contact block.

Click **Publish homepage layout** to apply layout changes. Content moderation, underlying source pages, and their SEO settings remain separate.

## Preview and verification

The feature editor provides an unsaved card preview. **Preview saved features** renders the actual homepage components in an authenticated admin page, including saved draft/inactive/future/expired pins, while excluding unavailable source content. **View live homepage** shows the public eligibility rules.

The new `HomeFeature` table holds foreign keys to existing content. `Settings.homepageConfig` holds section and hero configuration. Server actions enforce permissions, validate inputs and destinations, record audit events, and invalidate the public layout.

For deployment, run `prisma migrate deploy` and `prisma generate` before the normal build. Migration: `20260925200000_homepage_manager`.

Local verification: `playwright test tests/homepage.spec.ts tests/contact.spec.ts`. Tests restore homepage/contact settings and remove their temporary content, pins, uploaded media, and administrators.
