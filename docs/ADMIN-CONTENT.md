# Managing DocMarket without code

Sign in at `/admin`. A Super Admin has all content permissions. Editors can manage taxonomy and edit content; only roles with publishing permission can make drafts public.

## Categories and subcategories

Open **Sections & tags** (`/admin/sections`). Top-level categories are called sections in the data model.

- **Add category** creates a category page and, when selected, a navigation entry.
- Click a category to edit its name, description, order, visibility and SEO.
- Category URLs remain stable when names change, preserving existing links.
- Under **Subcategories**, add a name, select the parent category and save. Empty active subcategories appear immediately with a coming-soon message.
- Assign guides to the category and subcategory from the guide editor.
- Move or remove associated content before deleting a category or subcategory. This prevents accidental content loss. Hide a category using **Active** when permanent deletion is unnecessary.
- The hierarchy is category → subcategory → guides. Arbitrary nested subcategories are not implemented.

## Publishing and freshness

Public pages read the latest database state on each request. Saving or publishing invalidates the public layout and its pages. No code change, build or deployment is required. Visitors already looking at a page must refresh or navigate again; this is not a live push update.

Draft, pending-review, unpublished and archived content stays private. New content must be published to appear publicly. Scheduled publication still needs the configured automation runner.

## FAFSA

The additional subcategories are Schools actively admitting, How to set up BankMobile (BM), and How to resolve a blocked BankMobile (BM) account. These are taxonomy entries, not verified school listings or completed guides. Publish admissions dates and official source links only after checking them. Account troubleshooting should use official recovery and support procedures.

## Current limits

The admin manages guides, FAQs, platforms, resources, classes, instructors, bookings, media, tags and supported site settings. FAQ editing uses ordinary question-and-answer fields. Body editors accept plain text and optional Markdown formatting, with a preview.

This is a content management system, not an unrestricted visual website builder. Page layouts, arbitrary homepage sections, some fixed interface copy, built-in routes, class/resource category lists, payment integration configuration and application behavior still require development. Changing a category label does not rename a built-in application route. Deleting a navigation category does not delete the built-in Guides, Classes or Resources application pages.
