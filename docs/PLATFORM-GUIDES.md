# Platform guides

Open **Admin → Platforms → Edit platform → Assessment & Test Guides**.

- **Add Guide** opens the existing guide editor with the platform and section selected. Create as many guides as needed; each has its own URL and moderation status.
- Click a guide title to edit its body, description, image, SEO, FAQs, related guides, preparation tips, video, and resource links.
- **Feature** adds a published guide to the prominent featured area on its platform. Use **Homepage Manager** to explicitly pin it to the homepage.
- Drag guide rows, or use Up/Down, then **Save guide order**. The system reuses the guide's existing display order. A guide shared across platforms has the same ordering value everywhere.
- Publish, unpublish, or delete guides directly from the platform manager when your role permits. Deleting removes the guide everywhere; it does not merely detach it from this platform.
- Change **Preparation section heading** to use wording such as “How to Pass the Tests.” This is an editable setting on every platform, with no platform-name-specific logic.

## Types and sections

**Admin → Guide types** manages reusable types. The initial types cover assessment, test preparation, applications, interviews, qualifications, skills, practice, getting started, payment, verification, troubleshooting, and FAQ guides. Add or rename types without code.

Each type belongs to either the preparation section or **Other Guides**. Deleting a type preserves its guides as general guides. Existing guides without a type stay visible under Other Guides until an admin assigns a type.

Both primary-platform and additional-platform associations use the existing guide relationships. The platform editor's existing related-guide selection can attach an existing guide; the guide editor can share one guide with additional platforms.

## Visitor experience

Remote-work, marketplace, proxy, and generic platform pages use the same guide system. Only published guides in active sections are public. Featured guides appear near the top; the full list is grouped by preparation/other and ordered by the admin.

Visitors can search within a platform, filter by guide type, or use the main Guides page's platform and type filters. Guide links preserve their platform context for breadcrumbs and previous/next navigation. Global search includes preparation tips and type names; featured guides are prioritised within the existing relevance groups.

YouTube and Vimeo URLs are supported. Paste the video URL, not HTML. The player loads only when the visitor selects **Load video**. Unsupported hosts, scripts, and invalid resource URLs are rejected. Featured images and inline screenshots use the existing upload system.

Guides should contain original educational scenarios, preparation strategies, and official requirements. Existing draft/review/publish controls remain in place; the system has no answer-key, assessment-bypass, or leaked-material functionality.

## Deployment and testing

Apply `20260925220000_platform_guides` with `prisma migrate deploy`, regenerate the Prisma client, then build normally. This adds the reusable GuideType relation and guide extras without replacing existing content.

`playwright test tests/platform-guides.spec.ts tests/search.spec.ts` exercises multiple guides, custom types, publishing, uploaded images, ordering, featured visibility, filters, navigation, video validation, and search. Temporary content, types, media, and test accounts are removed afterward.
