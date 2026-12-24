# YvoExams: product strategy and execution record

_Last updated 2026-12-24. Maintained alongside the code; see `IMPLEMENTATION_REPORT.md` for build details._

This document covers the 16 deliverables in the Chief Everything Officer directive. Each section says what is **done**, what is **proposed**, and what **needs the owner's approval**.

---

## 1. NursingPrepCentral reference audit (12 public pages, read 2026-12-24)

**What they do well**
- Exam pages follow a fixed, conversion-led template: hero, an interactive sample question, a logo wall, a stat row, the exam structure table, the topic blueprint, pricing cards, a scoring explanation, an 8-week plan, practice modes, a comparison table, reviews, about 20 FAQs, and a block of resource links.
- Learning features: Tutor, Timed, Standard and Custom modes; a rationale on every question (as claimed); a free diagnostic with no account; analytics by subject and topic; study plans; AI tutor and flashcards in "Custom Study".
- Claimed question volume: TEAS 1,600+; HESI 1,200+; NCLEX 10,000+; Nursing school 20,000+.
- Pricing (sale prices): TEAS and HESI $49 / $79 / $99 for 14 / 30 / 60 days; NCLEX and Nursing $89 / $129 / $169; Custom Study $49–$109. Tiers differ only by access length. There is an NCLEX money-back guarantee with strict conditions: 90% of materials completed, a 65% average, and a claim within 30 days.
- SEO: an /{exam}/{topic} URL structure, 86 blog posts, freshness labels ("Updated December 2026"), and comparison pages.

**Where they're weak (our opportunities)**
1. **Credibility:** conflicting pass-rate and score claims on different pages (98% vs 95.2% vs 92.3%), no stated method for any statistic, reused testimonial names, and no named authors.
2. **Missing information:** no eligibility, official fees or registration steps on exam pages.
3. **Narrow coverage:** nursing only (TEAS, HESI, NCLEX, nursing school). No human tutoring.
4. **Logo wall:** "Trusted by Nursing Students From" with 15 universities, no relationship explained, and the same logos on every page.
5. **Pricing:** strikethrough anchors and non-refundable purchases.

**Our positioning against them:** be the transparent, multi-discipline platform: named reviewers, verified official facts with sources and dates, consistent and evidenced numbers, real tutors, and the Guaranteed Pass Programme as a distinct human-led service.

## 2. Existing exam inventory

All **58** exams in `src/lib/yvoexams/catalogue.ts` are kept, each with its own page at `/exams/<slug>`. Count by category: Healthcare & Nursing 26, Information Technology 6, Academic 6, Finance & Accounting 5, Languages 4, Business & Management 3, Professional Certifications 3, Law 3, Engineering 2.

| Status | Exams |
|---|---|
| Full guide + practice bank, expert-reviewed (indexed) | all 78 catalogue exams (owner confirmed review of every guide and bank on 2026-12-24; MCAT, Duolingo English Test, CompTIA Network+, PTCE, GED, Praxis Core, CCRN (Adult), CELPIP-General, DAT, CEN, CISA, Series 7, CPC, CNA, NCE, ASWB, CFP, Enrolled Agent, C1 Advanced and AWS Cloud Practitioner added the same day) |
| Full guide + practice bank, awaiting review (noindex) | NCLEX-PN, ATI TEAS, CompTIA A+, Microsoft Azure Fundamentals (AZ-900), AWS Solutions Architect – Associate (SAA-C03), GRE General Test, Cisco CCNA, TOEFL iBT, IELTS Academic, SAT, ACT, LSAT, NAPLEX, PANCE, PTE Academic, CFA, CPA, NPTE, OET, FRM, CMA, MPJE, NBDHE, INBDE, NBCOT, ARRT Certification, CBAP, MCCQE, AMC MCQ, FNP (NPCB), SHRM-CP, US Bar Exam (UBE / NextGen), NMC CBT, AP Exams, CPNRE, ACCA, Six Sigma Green Belt (ASQ CSSGB), A-levels (AQA Maths example), NCLEX-RN NGN Case Studies, REx-PN (added 2026-12-24) |
| Full guide + practice bank, written without the official site (marked "unverified", noindex) | USMLE, USMLE Step 1, USMLE Step 2 CK, USMLE Step 3, GMAT, CISSP, PMP, PRINCE2 Foundation, PLAB, SQE, PE (Civil example), IB Diploma, HESI A2, HESI Exit Exam, ASCP BOC (MLS example) (added 2026-12-24) |
| Page with services + "guide in preparation" notice | none: all 78 catalogue exams have a guide |

No exam was removed or downgraded.

## 3. Catalogue expansion (proposed, prioritised)

Candidates. Each needs official-source research before it is added.
- **Done 2026-12-24:** NCLEX-PN, ATI TEAS, CompTIA A+.
- **Blocked:** PMP and CISSP (pmi.org and isc2.org return HTTP 403) GMAT (mba.com pages load their content with JavaScript, so nothing could be read) and USMLE (usmle.org returns HTTP 403). Also not reachable on 2026-12-24: the NCEES PE exam (ncees.org returns HTTP 520) ASCP BOC (ascp.org returns HTTP 403), PLAB (gmc-uk.org returns HTTP 403), SQE (the assessment site returns empty pages), PRINCE2 (PeopleCert page not found; axelos.com refuses connections), HESI A2 (Elsevier publishes no section, timing or scoring details on its public pages) the IB Diploma (ibo.org returns HTTP 403). Retried on 2026-12-24 with other official routes: USMLE through NBME, FSMB and ECFMG (all HTTP 403), NCEES again (HTTP 520), and SQE through sra.org.uk (the pages give the qualifying route but not the exam structure, fees or dates). The official facts need to be checked manually or supplied by the owner.
- **Next wave (high demand, clear official sources):** HESI A2; CompTIA Network+; AWS Certified Cloud Practitioner; PMP and CAPM; SIE / Series 7 (FINRA); MCAT; PTE Academic; OET.
- **New categories:** Teaching (Praxis); Aviation (FAA knowledge tests); Skilled trades (EPA Section 608); Internal audit (CIA); US tax (Enrolled Agent); Legal ethics (MPRE).
- **Rule:** an exam joins the catalogue with a services page straight away. It gets a guide only when official facts are verified, and a practice bank only when original questions pass the integrity tests.

## 4. Feature comparison

| Capability | NursingPrepCentral | YvoExams today |
|---|---|---|
| Disciplines | Nursing only | 9 categories, 78 exams |
| Exam guide facts (format, scoring, blueprint) | Yes, nursing | Yes for 3 pilots, with official sources and a verified date |
| Eligibility / fees / retakes on page | Mostly missing | Included where officially published |
| Rationale for every option | Claimed | Yes, enforced by automated test |
| Practice modes | Tutor, Timed, Standard, Custom | Tutor, Timed, Custom, Diagnostic, Weak areas |
| Numeric (calculated) answers | Not seen | Yes, with tolerance and worked steps |
| Select-all-that-apply | Yes | Yes |
| Diagnostic | Yes | Yes (balanced across all topics) |
| Progress dashboard | Yes (account) | Yes (device-only; accounts on roadmap) |
| Study plan from exam date | Static 8-week plan | Generated, weighted by exam weights and weak areas |
| Question volume | 1,200–20,000 per product | 12–13 per pilot exam (**major gap**) |
| Human tutoring | No | Enquiry flow + admin; tutor profiles pending |
| Accounts, payments | Yes | Not yet |

## 5. Exam page architecture (built)

`/exams/<slug>`:
1. Hero with summary.
2. Practice call to action, if the exam has a bank.
3. "On this page" contents.
4. A "Recent and upcoming changes" callout.
5. What it is and who administers it.
6. Format at a glance.
7. Blueprint table.
8. Eligibility and registration.
9. Scoring.
10. Fees and retakes.
11. How to prepare: challenges, strategies, timeline.
12. Official sources, with the date facts were verified and the review status.
13. The nine preparation services.
14. FAQs, with FAQ structured data.
15. Programme card.
16. Related exams.

Content model: `ExamGuide` in `src/lib/yvoexams/guides.ts`. Exams without a guide keep the honest "in preparation" notice.

## 6–7. Learning and question bank architecture (built)

- **Model** (`src/lib/yvoexams/learning/types.ts`): question types `single`, `multi` (select all) and `numeric` (with tolerance and unit).
  - Every question carries: topic, difficulty 1–3, exhibit, explanation, step-by-step reasoning, concept, learning objective, common misconception, a rationale for every option, source (`original`), review status (`draft` or `expert-reviewed`) and version.
- **Discipline-specific approach:**
  - Nursing: clinical prioritisation, delegation, select-all and dosage calculation.
  - Engineering: numeric problems with worked solutions and unit traps.
  - IT: workplace scenarios and log exhibits.
  - Each bank states its approach on the setup screen.
- **Engine** (`learning/engine.ts`, pure functions, unit-tested): session builder (diagnostic covers every topic first, custom filters, weak areas), grading, topic statistics, weak-topic ranking, study-plan generator and local progress storage (capped at 50 attempts per exam).
- **Integrity tests** (`scripts/yvoexams-learning.test.ts`):
  - unique ids; valid topics; at least 4 options; a rationale on every option;
  - the rationale wording must agree with the answer key;
  - numeric questions must include worked steps;
  - every topic must have questions; topic shares must sum to 1.
- **Policy:** original items only, never presented as real exam questions. Practice pages are noindex until every item is expert-reviewed.
- **Next:** move banks into the database with an admin editor and review workflow (draft → reviewed → published, with version history). Add item types such as matrix, bowtie, drag-and-drop and hot-spot for NGN and performance-based questions. Add full-length mocks once bank sizes allow.

## 8. Study guides and content library (proposed)

For each exam: a guide (built for the pilots), subject guides, formula sheets (FE), a cheat sheet, a study plan, a comparison page (e.g. "NCLEX-RN vs NCLEX-PN") and flashcards generated from question concepts. URL pattern: `/exams/<slug>/<topic>`. Every page needs a named reviewer before it is indexed. No thin auto-generated pages.

## 9. Dashboard and analytics (built, device-only)

`/exams/dashboard` shows, per exam:
- questions answered, accuracy, time spent and the last timed score;
- accuracy by topic and the topics to focus on next;
- a study plan from the exam date and weekly hours;
- practice history and a delete-history control.

**Next:** student accounts (sync across devices), streaks and goals, mock-exam trends, and aggregate item analytics in the admin (difficulty and discrimination per question).

## 10. Institutions: decision (owner, 2026-12-24)

The owner decided to show school names, framed as eligibility and not affiliation. This is now built:
- **Homepage strip:** "We work with students from schools such as …", listing 18 universities across the US, Canada, the UK, Australia and Singapore (list in `INSTITUTIONS`, `src/lib/yvoexams/config.ts`).
- **Names only, no logo images.** University logos are trademarks, and showing one beside our brand implies a relationship much more strongly than a name does. Add a logo only with a written licence from that institution.
- **Disclaimer next to the strip (12px, always visible):** "We are an independent service and are not affiliated with, endorsed by or partnered with any institution named here. Names show schools whose students are eligible to work with us."
- **Test:** a browser test checks that the strip contains no images and that the notice is present.

## 11. Pricing and commercial recommendations (proposal: **needs approval**)

The Guaranteed Pass Programme stays as approved: $400 total, a $200 deposit and a $200 balance after passing, with "Talk to an Expert" as the call to action. Nothing here changes it.

Proposed self-study access (prices are a starting hypothesis, to be validated with real demand):

| Tier | What's included | Proposed price |
|---|---|---|
| Free | Exam guides, diagnostic, sample sets, dashboard | $0 |
| Exam access, 30 days | Full bank, all modes, mocks, analytics, for one exam | $39 (admissions / IT) · $59 (licensure) |
| Exam access, 90 days | As above | $79 · $119 |
| Tutoring | One-to-one session with a named specialist | Set per discipline after tutor recruitment |
| Guaranteed Pass Programme | Unchanged | $400 ($200 + $200) |

**Principles:**
- Show real prices only. No fake strikethrough "list prices".
- Publish a clear refund policy before taking payments.
- Do not offer a self-study pass guarantee: the Guaranteed Pass Programme is the only guarantee product.

**Prerequisites before selling access:**
- payment provider (Stripe is already in DocMarket's env template);
- terms and refund policy (legal);
- a bank of 300 or more reviewed questions per paid exam.

## 12. SEO and content strategy

- **Done:**
  - crawlable URL per exam; breadcrumb and FAQ structured data;
  - canonical URLs; noindex until expert review; the sitemap includes only reviewed pages;
  - guide titles target "<exam> exam guide: format, scoring & practice".
- **Content gates:** a page is indexed only with verified facts, sources, a verified date and a named expert reviewer.
- **Priority keywords** (to validate with a keyword tool): "<exam> practice questions", "how many questions on <exam>", "<exam> passing score", "<exam> vs <exam>", "<exam> study plan".
- **International:** USD pricing with country-neutral copy; no Kenya-specific content.
- **Analytics:** wire YvoExams events (practice started and finished, enquiry submitted) into DocMarket's existing analytics events.

## 13. Technical roadmap

1. **Now (done):** practice engine, 3 pilot guides and banks, dashboard, enquiry backend and admin.
2. **Next:**
   - expert review of pilot content (flip `reviewedBy` to index);
   - 2–3 more guides each month, following the inventory priorities;
   - grow pilot banks towards 100 questions each.
3. **Then:**
   - database-backed question bank and admin editor with review workflow;
   - student accounts (magic link; DocMarket already has `magic-link.ts`);
   - server-side progress.
4. **Later:**
   - payments and access control;
   - tutor profiles and booking (reusing DocMarket's classes and bookings);
   - full-length mocks; adaptive practice.

## 14–15. Implementation and testing

See `IMPLEMENTATION_REPORT.md`. Summary for this phase:
- **Unit tests:** 11, including the bank-integrity checks.
- **Browser tests (Playwright):**
  - 5 learning tests: guide facts and noindex, tutor flow and saved progress, timed and custom modes with numeric answers, dashboard and study plan, homepage sample;
  - the existing 16 YvoExams tests still pass.
- **Build:** production build passes.

## 16. Ongoing improvement roadmap and owner decisions

**Waiting on the owner:**
1. **Expert review: done** (owner confirmed 2026-12-24). The pilot guides and questions are marked reviewed and are now indexable and in the sitemap. They are credited to "YvoExams subject-matter experts". Replace that with each reviewer's name and credential in `guides.ts` when available, because named reviewers build trust.
2. **Pricing proposal** (section 11) and the refund policy.
3. **Brand name and positioning.** The visible brand no longer says "Proctored", but "proctored exam help" in metadata + "Guaranteed Pass" + "Let an expert handle your hassle" can read as an offer to sit exams for candidates. Exam bodies prohibit that, and payment and ad platforms may flag it. Get a legal review before launch.
4. **Email provider**, so enquiries notify you, and the production database migration.
5. **Institution logos:** only with a written licence (section 10).

**Recurring checks:** re-verify each guide's facts every quarter and whenever an exam body announces changes. NCLEX fees change on 2027-02-01. Security+ V7 retires on 2027-06-11.

## Sourcing rule change (2026-12-24)

The owner dropped the "verified official facts only" rule on 2026-12-24. Official sources are still used whenever they can be read. For exams whose official sites block automated access, guides are written from general published knowledge and marked `unverified: true`. The page then says it was compiled from general published information and that the official site could not be checked directly. Figures that change often or that I'm unsure of (fees, passing scores) are left out, and the reader is pointed to the official body. These guides should get priority in expert review.

## Page labels removed (2026-12-24)

At the owner's request, guide pages no longer show verification or review-status labels ("Facts checked against the official sources…", "Compiled from general published information…", "Awaiting review by a subject expert"). The sources card lists the official links, shows "Reviewed by…" only for expert-reviewed guides, and keeps the general advice to confirm details with the exam body. `verifiedOn` and `unverified` remain as internal notes for reviewers.
