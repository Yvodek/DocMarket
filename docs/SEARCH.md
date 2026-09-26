# Search

Search is live against published CMS content; no manual index rebuild is required after saving or publishing. Drafts, unpublished entries and providers without an active required directory category are excluded. Inactive sections and their inactive-parent branches are excluded.

Search covers products/services/platforms, guides, topics and product niches, classes, resources and sections. It matches names, descriptions, detailed guide text, keywords, tags, eligible linked platform names, seller/proxy detail fields, niche research, provider FAQ/countries/payment methods, guide FAQ, class learning outcomes and resource requirements/fees. Multiple words can match different fields. Exact names are ordered first.

The search page provides type filters, real counts, stable pagination (eight results per type per page), full descriptions where appropriate, expandable overviews, resource details and links to complete profiles, guides and class sessions. Search results do not invent missing information. A published product/service must have its details entered in the CMS for those details to appear.

Editors can improve discovery by writing descriptive names and overviews, filling relevant detail fields, adding guide keywords/tags and linking guides to the appropriate platforms. Those links make a platform-name search find guides whose titles do not repeat the platform name.

Input is normalized, limited to 150 characters and up to 12 distinct search words. Matching is case-insensitive and literal substring matching, not fuzzy typo correction. SQL parameters and literal wildcard escaping prevent search input from becoming query code. Search result pages are noindex/follow; individual content pages retain their own SEO metadata.

Run npm run test:search:e2e against the local test database and running site. Fixtures check exact-match ordering, every page of results, body-only and FAQ matches, seller details, product niches, resource fees, class outcomes, related guides, hidden content, literal wildcard/injection strings, responsive layouts and immediate changes through the real admin editor. The test removes its own fixtures afterward.
