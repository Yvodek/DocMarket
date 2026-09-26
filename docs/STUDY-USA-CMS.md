# Study in USA

Study in USA is the main category at /study-in-usa. Its child pages are FAFSA & Financial Aid (/fafsa), Schools & Admissions, Scholarships, Application Guides, Student Banking & BankMobile, and Classes & Support.

All existing FAFSA guide URLs, class links and school/BankMobile anchors are preserved. The new topic pages link to those resources rather than duplicating or moving them.

In Admin > Sections & tags, edit a category and choose its Parent category. Choose None to make it a main category. Main categories can contain child pages; those pages can retain their existing guide-topic subcategories. A category with child pages must have its children moved before it can itself be nested. Cycles and deleting non-empty parents are rejected.

Active child pages automatically appear on the parent page, ordered by Display order. Children do not appear as duplicate main navigation entries. Names, descriptions, SEO, order and visibility use the existing editor. URLs remain stable after renaming or reparenting. Guide breadcrumbs show the parent, and filtering guides by the parent includes child-section guides.

Deploy the section hierarchy migration and generate Prisma Client, then run npm run db:seed:study. The seed adds the hierarchy once, preserves existing content, and does not override subsequent editorial decisions.

FAFSA eligibility is distinguished from general international-student funding. Introductory guidance links to Federal Student Aid and EducationUSA. Editors should review current official eligibility, admissions and funding information before making more specific claims.

Validation: npm run test:study:e2e checks public hierarchy, preserved FAFSA pages/anchors, guide filtering, parent breadcrumbs, mobile navigation and widths, admin create/edit/hide/delete, and rejection of self-parenting.
