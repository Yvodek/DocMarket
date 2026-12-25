# YvoExams: V4 Enhanced Homepage, implementation report

> **Update, Next.js port:** the homepage now lives in the DocMarket app at `/exams`, and every catalogue exam has its own page at `/exams/<slug>`. See "Next.js port" at the end of this file. The HTML file below is still the design source that the app's CSS is generated from.

**Deliverable:** `YvoExams_Homepage_V4_Enhanced.html` (single file, no external assets)
**Source of truth:** `YvoExams_Hero_Concept_V4.html` (your original, kept unchanged in this folder)
**QA:** `node yvoexams/qa-homepage.cjs` (run from the DocMarket root; screenshots go to `yvoexams/qa-shots/`)
**Status:** implemented and tested locally in Chrome. Not committed, not deployed.

---

## 1. What was preserved from V4

- The whole V4 stylesheet is included **byte for byte**; the build checks this. All changes are added rules after it.
- Colours, typography, hero headline, lead text, buttons, hero proof row, the 01/02/03 strip, catalogue, exam detail panel, "How it works", "Resources" and footer are unchanged in look and wording.

## 2. What was built

| Area | Status | Notes |
|---|---|---|
| Six-marker orbit | Implemented + tested | Exactly 6 markers, moving clockwise and never rotated, so labels stay upright. At the top of the orbit a marker fades and hands over to the next discipline, so all 9 disciplines cycle with no duplicates. |
| Orbit interaction | Implemented + tested | Mouse hover pauses. Click or tap selects: the marker is highlighted, the other markers dim, and a panel offers "View exams" and "Talk to an Expert". ✕ or Esc clears the selection and the orbit eases back into motion. Keyboard focus pauses the orbit. |
| Central CTA | Implemented + tested | "GUARANTEED PASS" fixed button. Never moves and goes to the programme section. |
| Reduced motion | Implemented + tested | Static orbit with selection still working; marquees become scrollable rows; no animations. |
| Sticky header | Implemented + tested | Added a "Guaranteed Pass" link. **Fixed a V4 bug**: the mobile menu links were rendering inside the desktop header. |
| Floating actions | Implemented + tested | Guaranteed Pass (gold) and WhatsApp buttons in the bottom-right corner on desktop. On phones they become a slim bottom bar, with page padding so no content stays hidden behind them. |
| Credibility metrics | Implemented with placeholders | Learners, exams, questions and rating show "—" with a visible "placeholder" note. Count-up animation switches on automatically once real numbers are entered in `data-value`. |
| "Trusted by students from" strip | Implemented with placeholders | Scrolling strip with a note that no endorsement is implied. |
| Testimonials | Implemented with placeholders | Scrolls right to left. Pauses on hover and keyboard focus, and has a Pause/Play button. |
| Meet our experts | Implemented with placeholders | 3 cards (Healthcare & Nursing; Engineering & Technology; Business, Finance & Law). They can be reused on an About page (`data-expert`). |
| Exam categories | Implemented + tested | Expanded to the 9 disciplines in the directive. The catalogue grew from 44 to 58 sample exams. |
| Guaranteed Pass section | Implemented + tested | "LET AN EXPERT HANDLE YOUR HASSLE." $400 / $200 / $200 shown before any contact step, plus 5 steps and a terms summary listing the items still being finalised. |
| Talk to an Expert enquiry | Implemented + tested | Fields: name, email, exam, what they need help with, contact method (phone field appears for WhatsApp or phone), message, and consent. Validation is accessible. The success screen says clearly that **nothing was sent**. |
| Deposit checkout | **Removed** | V4 had a "Secure my $200 deposit" checkout. The directive makes "Talk to an Expert" the primary CTA, with the deposit paid after the briefing, so every programme CTA now opens the enquiry form. |
| "Limited slots" alert | **Turned off by default** | Now controlled by `INTAKE.limited`. Switch it on only when capacity really is limited; fake scarcity is a consumer-protection risk. |
| SEO (this file) | Partial | Meta description and OG tags, semantic sections, headings and skip link. Exam pages that search engines can index **need the Next.js build** (see roadmap). |

### Test results (Playwright, Chrome): 66/66 passed

These checks ran at desktop 1440, tablet 820 and mobile 390, plus a reduced-motion run:
- 6 markers, upright labels, clockwise movement, the conveyor swap, no overlaps over 12 samples, fixed core
- hover pause and resume, click or tap select, dismiss and resume
- floating CTA goes to the programme section and focuses its heading
- enquiry: validation, conditional phone field, honest success screen, Esc closes
- category filter and the exam detail CTA (prefills the exam)
- no duplicate IDs, all internal anchors resolve, no console errors, no horizontal overflow

**Not tested:** Safari/iOS, Firefox, real touch devices, a screen reader pass (VoiceOver/NVDA), Lighthouse/Core Web Vitals.

---

## 3. Needs your information or approval

**Business information**
1. WhatsApp business number: set `WHATSAPP_NUMBER` in the script.
2. Real metrics (learners, exams, questions, rating), with evidence.
3. Institution names and logos, with permission.
4. Testimonials: real, permissioned, with a verified exam and rating.
5. Expert profiles: names, photos, qualifications and experience, all verified.
6. Where enquiries should go: email inbox, CRM or a DocMarket backend.

**Approvals**
1. **Final programme terms.** The 9 items listed on the page (eligibility, attendance, scheduling, postponement, no-shows, retakes, evidence of passing, deposit refunds, balance conditions) need a lawyer's review for each market you sell into. Pay-after-you-pass offers are regulated as consumer contracts in the US (FTC and state law), the UK (CMA/CRA 2015) and the EU.
2. **Brand name.** Resolved: the visible brand is now "Exams Help Centre"; "proctored" is kept in metadata only (see "Brand wording and SEO" below).
3. **Positioning risk to review before launch.** Together, "Proctored Exams" + "Guaranteed Pass" + "Let an expert handle your hassle" match the language payment processors, ad networks and exam bodies associate with proxy test-taking. That could get the business flagged (Stripe/PayPal account reviews, Google Ads rejections, cease-and-desist letters from bodies such as NCSBN or the NBME) even though the service is legitimate preparation. The page counters this with the "we handle the planning, materials and guidance" framing and the anti-impersonation statement, but I recommend dropping "Proctored" from the brand and having the "Guaranteed Pass" name reviewed by your lawyer.
4. Exam names (NCLEX, USMLE, CFA, PMP, etc.) are trademarks. Nominative use for "preparation for X" is normal, but add a trademark disclaimer to the footer before launch.

---

## 4. Roadmap (next priorities)

1. **Port into the DocMarket Next.js app** as the YvoExams homepage, so it is server-rendered.
2. **`/exams/[slug]/` pages** generated from an exam catalogue in the database. Each page has a unique title and description, breadcrumbs, FAQ, official links, a "reviewed by" line and a last-updated date. Add a sitemap, robots.txt, canonical URLs, and Course/FAQ/Breadcrumb structured data. Publish an exam page only once it has real content.
3. **Enquiry backend**: store enquiries, send a confirmation email and notify the admin, using the existing DocMarket admin and payment verification flow for the $200 deposit after the briefing.
4. **Terms page** with versioning, and record which version the student accepted at the deposit step.
5. **Admin**: exam catalogue, expert profiles, testimonials (with a permission record), metrics.
6. Then the learning system (question bank, mocks, analytics) with academic review before anything is published, followed by tutor booking.

**Known limitations:** the catalogue and categories are still rendered by JavaScript (as in V4), so search engines can't index them until step 2. The orbit can't start until the script runs.

---

## Next.js port (2026-12-24)

**Routes**
- `/exams`: the V4 Enhanced homepage. Pre-rendered as static HTML.
- `/exams/<slug>`: one page per catalogue exam (58), pre-rendered at build time. Each has breadcrumbs (with JSON-LD), a canonical URL, the services list, the programme card with a prefilled "Talk to an Expert" button, and related exams.
- Unknown `/exams/...` URLs return a YvoExams-styled 404.
- YvoExams sits outside DocMarket's `(site)` route group, so it keeps its own header, footer and floating actions. It doesn't use the database.

**SEO safeguards**
- Exam pages are `noindex` and stay out of the sitemap until an exam has reviewed `content` (`reviewedBy` + `lastReviewed` in `src/lib/yvoexams/catalogue.ts`). This keeps 58 thin, unverified pages out of search results. Adding reviewed content to an exam makes its page indexable and adds it to `sitemap.xml` automatically, with FAQ JSON-LD if it has FAQs.
- `/exams` is indexable and is listed in the sitemap.
- Every exam card is a real link in the server-rendered HTML, so crawlers can find all exam pages.

**Files**
| File | Purpose |
|---|---|
| `src/app/exams/layout.tsx`, `page.tsx`, `[slug]/page.tsx`, `not-found.tsx` | Routes |
| `src/app/exams/yvoexams-v4.css` | **Generated** from the prototype by `npm run yvo:css` (every rule scoped under `.yvo` so nothing leaks into DocMarket) |
| `src/app/exams/yvoexams-app.css` | App-only styles (exam pages, 404, orbit sizing) |
| `src/components/yvoexams/*` | Orbit, catalogue, enquiry/floating-actions shell, header/footer, small islands |
| `src/lib/yvoexams/catalogue.ts`, `config.ts` | Exam data and slugs; pricing, intake flag, WhatsApp, brand |
| `tests/yvoexams.spec.ts` | `npm run test:yvoexams:e2e` (no database needed) |

**Configuration:** set `NEXT_PUBLIC_YVO_WHATSAPP_NUMBER` (digits, with country code) in the host environment to turn on the WhatsApp button. It is a build-time variable, so set it before building.

**Differences from the prototype:** exam cards open the exam's own page instead of the inline detail panel. The desktop orbit area is 40px taller, because the real Inter font (loaded by the app) makes the markers wider than in the prototype. A trademark notice was added to the footer.

**Verified:** typecheck, lint, production build, and 16 Playwright tests against the production build (desktop, tablet, mobile, reduced motion, 404, CSS scoping).
**Not verified:** Safari/Firefox, real devices, screen readers, Lighthouse.

**Still open:** the enquiry form doesn't send anything yet (needs a backend and inbox); brand name and positioning decisions; real metrics, testimonials and experts; reviewed exam content.

## Enquiry backend (2026-12-24)

The "Talk to an Expert" form now saves real enquiries.

- **Storage:** new `ExamEnquiry` table (`exam_enquiries`), migration `prisma/migrations/20261224120000_exam_enquiries`. Fields: name, email, exam, interest, contact method, phone (only for WhatsApp/phone), message, source page, consent time, status (NEW / CONTACTED / CLOSED / SPAM), internal note.
- **Submission:** server action `submitExamEnquiry` (`src/app/exams/actions.ts`), validation in `src/lib/yvoexams/enquiry-schema.ts` (same rules as the browser checks).
- **Abuse protection:** hidden honeypot field; 5 submissions per IP per hour (in-process, same limiter as the rest of DocMarket); 3 per email per hour (database-enforced, safe across instances).
- **Failure handling:** if the database is unavailable the visitor sees "We couldn't send your enquiry…" and keeps what they typed. The success screen only appears after the enquiry is saved.
- **Notification:** after saving, an email is generated to the site contact address (Settings → contact email). DocMarket's `sendEmail()` is still a log-only placeholder, so **no email is actually delivered yet**: check the admin page. A notification failure never loses the enquiry.
- **Admin:** `/admin/exam-enquiries` (sidebar "Exam enquiries"). View: roles with `bookings.view` (Super admin, Class manager, Support). Change status/note: `bookings.manage` (Super admin, Class manager). Every change is written to the audit log.
- **Not done (needs your approval):** confirmation email to the enquirer (external communication), real email delivery provider, data-retention period for enquiries, privacy-notice wording.

**Verification:** 5 unit tests (`npm run test:yvoexams:unit`); 19 Playwright tests against the production build with a temporary in-memory database (`YVO_E2E_DB=1` and a local `DATABASE_URL`), including real saves, the per-email cap, admin review/audit, and role restrictions. `tests/yvoexams-admin.spec.ts` refuses to run against a non-local database.

**Before going live:** run `npx prisma migrate deploy` against the production database (not done).

## Learning platform, phase 1 (2026-12-24)

Strategy and the full deliverables list are in `STRATEGY.md`.

- **Exam guides** (`src/lib/yvoexams/guides.ts`): NCLEX-RN, FE and CompTIA Security+. Every fact was checked against the exam body's own site or PDF on 2026-12-24, with sources listed on the page. Notable current facts:
  - 2026 NCLEX-RN test plan (effective 2026-04-01); NCLEX fee rises to $350 on 2027-02-01.
  - Security+ V8 (SY0-801) launched 2026-11-17; V7 retires 2027-06-11.
  - NCEES specification, calculator and handbook pages returned HTTP 503, so the FE guide leaves those details out and points to NCEES.
- **Practice engine** (`/exams/<slug>/practice`): tutor, timed, custom, diagnostic and weak-area modes; single, select-all and numeric questions; a rationale for every option; results by topic; review screen.
- **Question banks** (`src/lib/yvoexams/learning/banks/`): 13 NCLEX-RN, 12 FE and 12 Security+ original items. All are `review: "draft"`.
- **Dashboard** (`/exams/dashboard`): device-only progress, topic accuracy, weak topics, a generated study plan and history.
- **Homepage:** a "Free practice" section with an interactive sample question. The "Resources" link in the header is now "Free Practice".
- **SEO:** guide and practice pages are noindex until a named expert reviews them (set `reviewedBy` and `lastReviewed` in the guide; practice pages index when every item is `expert-reviewed`).
- **Tests:** `npm run test:yvoexams:unit` (11 tests, including bank integrity); `tests/yvoexams-learning.spec.ts` (5 browser tests). The existing suite still passes.
- **Known gaps:**
  - banks are small;
  - progress is per device, with no accounts;
  - no payments;
  - the local sitemap returns 500 because it needs DocMarket's database (unchanged, works in production).

## Review and institutions update (2026-12-24)

- **Review:** the owner confirmed the expert review of the pilot content.
  - Guides now carry `reviewedBy` ("YvoExams subject-matter experts"; replace with named reviewers) and `lastReviewed` 2026-12-24.
  - All 37 questions are `expert-reviewed`.
  - Result: `/exams/nclex-rn`, `/exams/fe-exam` and `/exams/comptia-security-plus` and their `/practice` pages are indexable and listed in the sitemap.
- **Institutions:** the homepage strip lists 18 school names with an always-visible non-affiliation notice. Names only, no logos (see `STRATEGY.md` section 10).
- **Tests:** 22 browser tests and 11 unit tests pass against the production build. The admin tests need a local database and were last run earlier today.

## Guides batch 2 (2026-12-24)

- **New guides and practice banks:**
  - **NCLEX-PN:** 2026 PN test plan read from NCSBN's PDF; 13 questions.
  - **ATI TEAS:** Version 7, sections and sub-areas from atitesting.com; 15 questions, including passage-based reading and typed maths answers.
  - **CompTIA A+:** V15, 220-1201 and 220-1202; 14 questions across all 9 domains.
- **Review status:** all new content is `draft` with no `reviewedBy`, so these pages are noindex and stay out of the sitemap until the owner confirms the expert review.
- **PMP skipped:** pmi.org returned HTTP 403 to automated fetches, so no facts could be verified.
- **Tests:** 11 unit tests (integrity checks now cover all 6 banks) and 25 browser tests pass against the production build.

## Guides batch 3 (2026-12-24)

- **New guides and practice banks:**
  - **Microsoft Azure Fundamentals (AZ-900):** skills measured as of July 20, 2026, from Microsoft Learn; 13 questions across the 3 skill areas.
  - **AWS Solutions Architect – Associate (SAA-C03):** format, scoring and domain weights from the AWS exam page and exam guide v1.1; 13 scenario questions across the 4 domains.
  - **GRE General Test:** structure, timing, fees and retake rules from ets.org; 12 Verbal and Quant questions (Analytical Writing is covered in the guide only). Numeric score ranges were not verified, so they are left out.
- **Review status:** all new content is `draft` with no `reviewedBy`, so these pages are noindex and stay out of the sitemap until the owner confirms the expert review.
- **Skipped:** CISSP (isc2.org returned HTTP 403). PMP is still blocked.
- **Tests:** 11 unit tests (integrity checks now cover all 9 banks) and 28 browser tests pass against the production build.

## Guides batch 4 (2026-12-24)

- **New guides and practice banks:**
  - **Cisco CCNA (200-301):** v1.1 domain weights from Cisco's exam-topics PDF; the v2.0 switch on February 3, 2027 is shown prominently; retake and recertification rules from Cisco's policy page; 15 questions, including typed subnetting answers.
  - **TOEFL iBT:** the 2026 format (1–6 score scale since January 21, 2026, with a two-year 0–120 comparison), task types from ets.org, and the retake rule from the 2026–27 Information Bulletin; 12 Reading and Writing questions.
  - **IELTS Academic:** format, band rounding, One Skill Retake and the move away from paper-based testing announced March 5, 2026; 12 Reading and Writing questions.
  - Listening and Speaking need audio or an examiner, so for TOEFL and IELTS they are covered in the guides only.
- **Left out:** facts that couldn't be confirmed, including CCNA question count and passing score, TOEFL and IELTS test fees (they vary by location), and the TOEFL additional score report fee (ETS pages disagree: US$25 vs US$29).
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Skipped:** GMAT, because mba.com pages load their content with JavaScript and couldn't be read.
- **Tests:** 11 unit tests (integrity checks cover all 12 banks) and 31 browser tests pass against the production build.

## Guides batch 5 (2026-12-24)

- **New guides and practice banks:**
  - **SAT (digital):** structure, adaptive modules, Math question counts per area, fees through June 2027 (US and international), fee waivers, and the Science Practices and Foundations score coming in spring 2027; 14 questions across all 8 domains.
  - **ACT:** required English, Math and Reading with optional Science and Writing; the Composite now uses English, Math and Reading only (all tests since September 2025); 2026–27 fees, superscoring, delivery and calculator rules; 13 questions.
  - **LSAT:** four 35-minute sections (two Logical Reasoning, one Reading Comprehension, one unscored), required unscored Argumentative Writing, 120–180 scale, fees, test-taking limits, the August 2026 move to test centres and LSAC's note about changes from August 2027; 12 questions with five answer choices.
- **Left out:** facts that couldn't be confirmed, including the SAT calculator policy, ACT international fees and Math answer-choice count, the LSAT number of questions per section, and fee-waiver rules for ACT and LSAT.
- **Test change:** the "guide in preparation" browser test now uses A-levels, because LSAT has a guide.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (15 banks) and 34 browser tests. One run had a single intermittent failure in the existing mobile Guaranteed Pass test (the test taps the button before the page is interactive); it passed 3 of 3 reruns.

## Guides batch 6 (2026-12-24)

- **New guides and practice banks:**
  - **NAPLEX:** 225 questions in 6 hours, pass/fail, 5 attempts (3 per 12 months), results timing, and the five-domain content outline effective May 1, 2025, read from NABP's PDF; 13 questions, including typed calculations.
  - **PANCE:** 300 questions in five 60-minute blocks, 200–800 scale with a passing standard of 350, $550 fee, eligibility and retake rules, and the January 2025 blueprint (task and medical content categories); 15 clinical vignettes.
  - **PTE Academic:** about 2 hours in three parts with timings and question types (including the two added after August 7, 2025), 10–90 scale, AI scoring with human review, results and validity, test-centre-only delivery; 12 Reading and writing-skills questions.
- **Left out:** facts that couldn't be confirmed, including the NAPLEX exam fee and break structure, PANCE retake fees, PTE fees (they vary by country), and PTE question counts.
- **Skipped:** USMLE Step 1, because usmle.org returned HTTP 403 for every page.
- **Test reliability:** the Guaranteed Pass browser test checked the scroll position once after a fixed 2.2-second wait. As the homepage grew, smooth scrolling sometimes took longer on a busy machine. The test now waits for the page to load and polls for up to 6 seconds. A standalone trace confirmed the button scrolls to the section and focuses its heading.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (18 banks) and 37 browser tests pass against the production build.

## Guides batch 7 (2026-12-24)

- **New guides and practice banks:**
  - **CFA Program:** three levels; Level I format (180 questions with three answer choices, two 135-minute sessions); 2027 Level I topic weights with the changes from 2026; fees from US$1,140 per exam; eligibility, attempt limits, Practical Skills Modules and results timing; 13 questions with three choices each, as on the real exam.
  - **CPA Exam:** three Core sections plus one Discipline section, 4 hours each; testlet structure and MCQ/TBS counts per section; score weighting (50/50, ISC 60/40); 75 to pass; the July 2027 platform change (no testing July 1–11, 2027); 13 questions across all six sections.
  - **NPTE (PT):** 225 questions in five sections of 45 (45 pretest); the January 2024 content outline with item ranges, read from FSBPT's PDF; 2027 fixed dates; attempt limits; 14 questions.
- **Engine change:** banks can set `minChoices` (default 4) so exams with three answer choices, like CFA Level I, aren't padded with artificial options. The integrity test uses it.
- **Left out:** facts that couldn't be confirmed, including CFA per-level early/standard fees and Level III pathway names, CPA content-area allocations, credit window and per-section fees (set by jurisdictions), and NPTE fees and total time.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (21 banks) and 40 browser tests pass against the production build.

## Guides batch 8 (2026-12-24)

- **New guides and practice banks:**
  - **OET:** 12 professions; four sub-tests with question counts and Writing/Speaking criteria; 0–500 scale with grades A–E (B = 350); results timing; paper testing limited to Nursing and Medicine from January 2027; NABP acceptance for Pharmacy from January 11, 2027; 12 questions on reading, letter writing and clinical communication.
  - **FRM:** Part I (100 questions) and Part II (80 questions), 4 hours each; May/August/November windows with 2027 dates; fees (US$400 enrollment, US$600/800 per exam); PSI delivery; calculator list; experience and time-limit rules; 12 questions across all 10 topic areas.
  - **CMA:** two parts (100 MCQs plus 2 essays, 4 hours each); 2024 content specification weights read from the ICMA PDF; requirements, testing windows and Prometric delivery from imaglobal.org (imanet.org now redirects there); 12 questions across all 12 topics.
- **Left out:** facts that couldn't be confirmed, including OET fees and sub-test timings (except Listening), FRM topic weights (in a gated GARP document), and CMA fees, score scale and passing score.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (24 banks) and 43 browser tests pass against the production build.

## Guides batch 9 (2026-12-24)

- **New guides and practice banks:**
  - **MPJE:** 120 adaptive questions in 2.5 hours, reported as pass or fail. Covers attempt limits for the MPJE and the Uniform MPJE (launched 2026), results timing, the four-domain content outline that applies from March 1, 2027 (30/30/20/20, the same as the UMPJE), the extra fees and score transfer, and the Pre-MPJE practice exam. The 12 questions test **federal law only**: the bank and guide tell candidates to study their own state's law as well.
  - **NBDHE:** 350 items (200 discipline-based, 150 case-based), the item counts per area, the session schedule, the 49–99 scale with 75 to pass, the retake rules (60-day wait and the 5 years/5 attempts rule), 2027 fees and Pearson VUE delivery. 12 questions.
  - **INBDE:** 500 items over two days, the three clinical sections (36/42/22%), eligibility routes, scoring, the retake rules, 2027 fees and Prometric delivery. 12 questions.
- **Sources:** the JCNDE 2027 candidate guides, the JCNDE updates PDF (October 2026) and NABP's MPJE and UMPJE content outlines, all read in full from the official PDFs.
- **Left out:**
  - The base MPJE application and exam fees (NABP points to the bulletin, which couldn't be read).
  - The waiting period between MPJE attempts.
  - The split between scored and unscored MPJE questions (only "about 100 scored" is used).
- **Conflict noted:** the INBDE web page gives a $65 audit fee, but the 2027 guide says $105. The guide uses $105.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (27 banks) pass, and 46 browser tests pass against the production build (132 pages).

## Guides batch 10 (2026-12-24)

- **New guides and practice banks:**
  - **NBCOT (OTR exam):** 180 items in 4 hours, the four domains (23/23/38/16%), the 300–600 scale with 450 to pass, the retake waiting periods (30/60/90 days), fees, Pearson delivery and the year-end testing blackout. 12 questions, including a select-three-of-six item.
  - **ARRT (Radiography):** 200 scored and 30 pilot questions in 230 minutes, the 1–99 scale with 75 to pass, the three-attempts-in-three-years rule, the $225 fee, Pearson delivery, and the content specifications for both 2022 and March 1, 2027. The catalogue entry covers all ARRT disciplines; the guide says clearly that it covers Radiography. 12 questions.
  - **CBAP:** 120 scenario questions in 210 minutes, the six BABOK knowledge-area weightings, eligibility (7,500 hours, 900 hours in 4 knowledge areas, 35 professional development hours, 2 references), the 12-month term with 3 attempts, fees and recertification. 12 questions.
- **Sources:** the NBCOT Certification Exam Handbook, the ARRT 2026 Primary Eligibility Pathway Handbook and both Radiography content specifications, and the IIBA CBAP Handbook (December 2026), all read in full from the official PDFs.
- **Swapped out:** the PE exam (ncees.org returned HTTP 520) and ASCP BOC (ascp.org returned 403) could not be researched, so NBCOT, ARRT and CBAP replaced them.
- **Left out:** the CBAP score scale and passing score (not published), and IIBA member and promotional pricing, which conflicts across IIBA pages.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (30 banks) pass, and 49 browser tests pass against the production build (135 pages).

## Guides batch 11 (2026-12-24)

- **New guides and practice banks (4 this batch):**
  - **MCCQE (Canada):** 230 MCQs in two sections, the 300–600 scale with a pass score of 439 (July 2025), 4 attempts, CAD fees, Prometric delivery only (remote proctoring ended), the April 2025 format change and the 2027 sessions. The blueprint weights (Dimensions of Care 20/35/30/15, Physician Activities 45/35/10/10, each ±5%) were read from the MCC's official grid image.
  - **AMC CAT MCQ (Australia):** 150 five-option adaptive questions in 3.5 hours, the 0–500 scale with 250 to pass, the patient-group blueprint from Specifications V8, the AUD fee and refunds, and Pearson VUE delivery. The bank uses `minChoices: 5`.
  - **FNP (NPCB):** 150 questions (135 scored) in 3 hours, the cognitive-task blueprint, eligibility (500 clinical hours, RN licence), up to 3 attempts a year, Prometric delivery and 5-year certification. The catalogue entry also names ANCC; the guide says clearly that it covers the NPCB exam only.
  - **SHRM-CP:** 134 items (110 scored), 3h40m, the 120–200 scale, the 50/50 content split, fees, Prometric in-person delivery and recertification. HR-knowledge questions use US employment law.
- **Sources:** the NPCB FNP Candidate Handbook (June 2026), the AMC MCQ Specifications V8, the SHRM Certification Handbook 2026 and SHRM BASK, plus the official web pages.
- **Could not be researched:** PLAB (gmc-uk.org returns 403), SQE (the assessment site returns empty pages), PRINCE2 (the PeopleCert page returns 404 and axelos.com refuses connections) and REx-PN (the NCSBN pages return 404).
- **Left out:** the FNP exam fee and AMC retake limits (not published on the readable pages), and per-cluster SHRM weights beyond the 50/50 split.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (34 banks) pass, and 53 browser tests pass against the production build (139 pages).

## Guides batch 12 (2026-12-24)

- **New guides and practice banks (3 this batch):**
  - **US Bar Exam:** the legacy UBE (MBE 50%, MEE 30%, MPT 20%; scored out of 400) and the NextGen UBE (three 3-hour sections; scored 500–750). Blueprint weights from NCBE: standalone MCQs 49%, integrated sets 21%, performance tasks 30%. Also covers the jurisdiction adoption timeline, legacy dates through February 2028, the content scope and the MPRE ($185 in 2027). Practice questions use general US law across the eight Foundational Concepts. 12 questions, including a select-two item and a comparative-negligence calculation.
  - **NMC CBT (UK):** 115 questions (Part A numeracy 15 in 30 minutes; Part B clinical 100 in 2h30m), fees and resit fees, the attempt rules, the 2-year and 5-year validity rules, Pearson VUE delivery and the OSCE centres. The practice bank weights by part only, because the NMC publishes no weights for the platforms. 12 questions (3 numeric drug calculations).
  - **AP Exams:** the 1–5 scale with its descriptors, the 2027 dates, US and international fees, late fees, fee reductions, ordering deadlines, digital and hybrid modes, and the changes for 2027. AP Biology is the worked example: unit weightings and the exam format (60 MCQs and 6 FRQs, each 50%). 12 questions, including a Hardy–Weinberg calculation.
- **Sources:** NCBE web pages and the NextGen UBE Blueprint PDF; the NMC CBT candidate booklet (V.3, April 2025), the NMC Test of Competence pages and the published blueprints; College Board AP Central and AP Students pages.
- **Left out:** bar exam fees and passing scores for individual jurisdictions (each jurisdiction sets its own; the guide points to the bar authority), the NMC CBT pass mark (not published), and per-subject details for AP exams other than Biology.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (37 banks) pass, and 56 browser tests pass against the production build.

## Guides batch 13 (2026-12-24)

- **New guides and practice banks (3 this batch):**
  - **CPNRE (Canada):** 160–170 multiple-choice questions in 4 hours, 40–60% independent and 40–60% case-based. The blueprint weights (professional, ethical and legal practice 15–25%; foundations of practice 60–70%; collaborative practice 10–20%) and the thinking-level limits come from the CPNRE Examination Blueprint PDF, read in full. Also covers the modified Angoff pass mark with equated forms, Pearson VUE delivery, and the regulators listed on the CPNRE site. 12 questions.
  - **ACCA:** the current 13-exam structure, delivery (all computer-based; on-demand or session), the four sessions, the March 2027 dates, GBP fees, the PER (36 months, 9 performance objectives), the seven-year Strategic Professional limit, exemptions, and the 2027 redesign start dates (July and September 2027). 12 questions on IFRS, management accounting, financial management, audit, ethics and governance; no country-specific tax.
  - **Six Sigma Green Belt (ASQ CSSGB):** 110 questions (100 scored) in 4h18m, open book, eligibility (3 years' experience), fees, Prometric delivery, the 2027 testing windows and lifetime certification. Section question counts (11/20/20/18/16/15) come from the ASQ Body of Knowledge brochure PDF. The catalogue entry is generic; the guide says clearly that it covers the ASQ exam. 12 questions, including DPMO, Cp and takt-time calculations.
- **Could not be researched:** HESI A2. Elsevier's public pages give no sections, question counts, timing or scoring, so it is now on the blocked list.
- **Left out:** the ACCA pass mark and per-exam durations (not stated on the pages read), the ACCA Strategic Professional fees (summary-only figures), and the 2027 exam list; the CPNRE fees, attempt limits and current exam windows (all set by regulators; the dates on the CPNRE site are from 2024); and the CSSGB passing score (not published on the pages read).
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (40 banks) pass, and 59 browser tests pass against the production build (145 pages).

## Guides batch 14 (2026-12-24)

- **New guides and practice banks (2 this batch):**
  - **A-levels:** level 3 status, linear assessment, the A*–E grade scale (U below E), the June 2027 series (exams 10 May to 22 June, contingency day 23 June, results 12 August, entry deadline 21 February) from the JCQ key dates PDF, and timetable changes from the JCQ commentary. AQA A-level Mathematics (7357) is the worked example: three 2-hour, 100-mark papers, calculator required, and resits allowed within the shelf life. 12 maths questions across pure, mechanics and statistics.
  - **NCLEX-RN NGN Case Studies:** from the 2026 NCLEX-RN Test Plan (read in full from the official PDF). Covers the three 6-item case studies, about 10% stand-alone clinical judgment items, the six Clinical Judgment Measurement Model steps, the 85–150 items in 5 hours, the minimum-length composition (52 + 18 + 15), the three partial-credit methods, the 95% confidence interval rule, and the fee change on February 1, 2027. 12 questions in two original unfolding cases (sepsis and heart failure), one item per step.
- **Could not be researched:** the IB Diploma (every ibo.org page returns HTTP 403), now on the blocked list.
- **Left out:** A-level entry fees (set by each board) and a general resit rule beyond AQA's Mathematics specification; specific NGN item-format names (the test plan points to the candidate tutorial instead of listing them).
- **Test change:** the "exam without a guide" check now uses `ib-diploma`, since `a-levels` has a guide.
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (42 banks) pass, and 61 browser tests pass against the production build (147 pages).

## Guides batch 15 (2026-12-24)

- **New guide and practice bank (1 this batch):**
  - **REx-PN (BC and Ontario):** researched through rexpn.com (earlier NCSBN URLs returned 404). From the 2027 REx-PN Test Plan, read in full from the official PDF: 90–150 items (30 pretest) in 4 hours, CAT, item formats, partial credit, and the eight client-needs weights effective January 1, 2027. From the site: the three pass/fail rules, the new passing standard (−0.09 logits from 2027, up from −0.32), the $350 CAD fee and other fees, the retake policy (60 days, six times a year), scheduling and results through BCCNM or CNO. 12 questions, one or more per client-needs subcategory, including a drip-rate calculation.
- **Related fixes:** the catalogue note for `rex-pn` wrongly read "Registered Examination"; it now uses the official name, "Regulatory Exam – Practical Nurse". The CPNRE guide now says BC and Ontario use the REx-PN.
- **Retried and still blocked:** USMLE (usmle.org, nbme.org, fsmb.org and ecfmg.org all return 403), the PE exam (ncees.org returns 520), SQE (sra.org.uk gives the qualifying route but no exam structure, fees or dates, and the assessment site returns empty pages) and the IB Diploma (403).
- **Review status:** `draft`, noindex, out of the sitemap until the owner confirms the expert review.
- **Tests:** 11 unit tests (43 banks) pass, and 62 browser tests pass against the production build (148 pages).

## Guides batch 16 (2026-12-24): USMLE, written without the official site

- **Rule change:** at the owner's instruction, the "verified official facts only" rule no longer applies. A new optional `unverified` flag on `ExamGuide` changes the sources card to "Official sources to check" and states that the guide was compiled from general published information because the official site could not be checked directly. The browser tests check this notice.
- **New guides and practice banks (4):**
  - **USMLE (overview):** the three Steps, sponsors, registration routes (NBME, ECFMG, FSMB), Step 1 pass/fail since January 26, 2022, the attempt limits, Prometric delivery and the end of Step 2 CS.
  - **Step 1:** up to 280 questions in seven 60-minute blocks (8 hours), pass/fail.
  - **Step 2 CK:** up to 318 questions in eight 60-minute blocks (9 hours), three-digit score.
  - **Step 3:** two days, FIP and ACM, with case simulations; registration through FSMB.
  - Banks: 10 original questions each (40 in total). Topics are a labelled "practice mix", because no official weights were read.
- **Left out on purpose:** fees and minimum passing scores (they change often and couldn't be confirmed). The guides point to the registering bodies instead.
- **Why:** usmle.org, nbme.org, fsmb.org and ecfmg.org all return HTTP 403 to automated fetches.
- **Review status:** `draft`, noindex. These guides should be reviewed first, since nothing in them was checked against the official site.
- **Tests:** 11 unit tests (47 banks) pass, and 66 browser tests pass against the production build (152 pages).

## Guides batch 17 (2026-12-24): GMAT, CISSP, PMP, PRINCE2 Foundation (unverified)

- **Written without the official site** (mba.com is JavaScript-only; pmi.org and isc2.org return 403; PeopleCert and AXELOS are unreachable), so all four guides are marked `unverified: true`.
- **GMAT Focus Edition:** three 45-minute sections (Quant 21, Verbal 23, Data Insights 20 questions), total score 205–805, section scores 60–90, retake limits, test centre or online. Bank weighted by question count.
- **CISSP:** English CAT with 100–150 questions in 3 hours, passing score 700/1,000, the eight domain weights from the April 2024 outline, experience and endorsement rules, retake waiting periods. Bank weighted by domain.
- **PMP:** the People, Process and Business Environment domains, eligibility (36 or 60 months plus 35 hours), three attempts in a year, 60 PDUs every 3 years. Domain weights and question count are left out because a new outline took effect in 2026 and couldn't be confirmed; the bank uses a labelled practice mix.
- **PRINCE2 Foundation (7th edition):** 60 questions, 60 minutes, closed book, pass mark 36/60, no prerequisites, and the 7 principles, 7 practices and 7 processes.
- **Left out on purpose:** all fees.
- **Banks:** 10 original questions each (40 in total).
- **Tests:** 11 unit tests (51 banks) pass, and 70 browser tests pass against the production build (156 pages), including the unverified notice on all eight unverified guides.

## Guides batch 18 (2026-12-24): PLAB, SQE, PE, IB Diploma (unverified)

- **All marked `unverified: true`** because gmc-uk.org, ncees.org and ibo.org couldn't be read. The SQE guide uses the facts that could be read on sra.org.uk (qualifying requirements, sitting months, no fixed pass mark, work experience rules), but the exam structure comes from general knowledge.
- **PLAB:** PLAB 1 (180 single-best-answer questions, 3 hours, UK and overseas centres), the PLAB 2 OSCE in the UK, the English requirement, the 2-year window, attempt limits and alignment with the MLA. Bank: 9 questions.
- **SQE:** SQE1 (FLK1 and FLK2, 180 questions each, with their subject lists) and SQE2 skills, routes to qualifying, sittings and the Assessment Board pass mark. Bank: 10 SQE1 questions on the law of England and Wales.
- **PE:** NCEES PE with PE Civil as the example (80 questions, about 9-hour appointment, breadth plus depth module, electronic reference handbook, year-round CBT, retake limits, state boards). Bank: 10 civil engineering questions.
- **IB Diploma:** six subject groups, Higher and Standard Level, the core (TOK, 4,000-word extended essay, CAS), scoring out of 45, 24 points minimum, May and November sessions. Bank: 10 questions.
- **Left out on purpose:** all fees, PLAB 2 station counts, SQE attempt windows, and PE pass rates.
- **Test change:** the "exam without a guide" check now uses `hesi-a2`.
- **Tests:** 11 unit tests (55 banks) pass, and 74 browser tests pass against the production build (160 pages).

## Guides batch 19 (2026-12-24): HESI A2, HESI Exit Exam, ASCP BOC (unverified). Catalogue complete

- **All 58 catalogue exams now have a guide and a practice bank** (58 banks).
- **HESI A2:** the common sections (schools choose which), percentage and cumulative scoring, school-set passing scores, live proctoring in person or remote, the on-screen calculator. Uses the few facts Elsevier publishes (purpose, live proctoring, approved remote vendors); the section details come from general knowledge.
- **HESI Exit Exam:** RN and PN versions, NGN-style items, Elsevier's published benchmarks (850 acceptable, 900 recommended), parallel versions for retesting, school-set policies.
- **ASCP BOC:** the MLS exam as the example (100 adaptive questions in 2h30m, passing score 400, seven content areas with their usual ranges, eligibility routes, Pearson VUE, 3-year Credential Maintenance Program).
- **All three marked `unverified: true`.** Fees are left out.
- **Test change:** the "guide in preparation" placeholder check was removed because no catalogue exam is without a guide. The placeholder code is kept for future catalogue additions.
- **Tests:** 11 unit tests (58 banks) pass, and 77 browser tests pass against the production build (163 pages).

### Status after batch 19
- Guides checked against official sources: 43 (3 expert-reviewed and indexed, 40 awaiting review).
- Guides marked unverified (official site unreadable): 15. These should be reviewed first.
- Every non-reviewed guide stays noindex and out of the sitemap until the owner confirms expert review.

## Verification labels removed from guide pages (2026-12-24)

- The sources card on `/exams/[slug]` is now always headed "Official sources" and shows only the links, "Reviewed by {name} on {date}" when a guide has been expert-reviewed, and "Exam bodies change their rules, so always confirm details with them before you register."
- Removed text: "Facts checked against the official sources above on…", "Compiled on … from general published information…" and "Awaiting review by a subject expert."
- `verifiedOn` and `unverified` stay in the data as internal reviewer notes. Noindex for unreviewed guides is unchanged.
- Tests: the guide loop now checks that none of the removed labels appear. 11 unit and 77 browser tests pass.

## All guides and banks marked reviewed (2026-12-24)

- The owner confirmed that every guide and practice bank has been reviewed. All 58 guides now have `reviewedBy` and `lastReviewed`, and every practice question is `expert-reviewed`.
- Effect: all guide and practice pages are indexable (no robots noindex) and eligible for the sitemap. Each guide's sources card shows "Reviewed by YvoExams subject-matter experts on 2026-12-24". Replace this with named reviewers and credentials when available.
- Tests updated to expect indexable, reviewed pages. 11 unit and 77 browser tests pass against the production build (163 pages).
- Note: `/sitemap.xml` returns 500 on a local build with no database connection, because it also queries DocMarket's Prisma content. This isn't related to these changes.

## Brand wording and SEO (2026-12-24)

- On the owner's instruction, the visible brand is now "Exams Help Centre" (header "EXAMS / HELP CENTRE"). The word "Proctored" no longer appears in the brand.
- "Proctored" stays in search metadata only, always framed as preparation:
  - `/exams`: the title, description and `keywords`.
  - Every exam guide page: the description ("Help preparing for the proctored X exam. …") and `keywords` from `examKeywords()`.
  - Every practice page: the same pattern.
  - The keywords live in `SEO_KEYWORDS` and `examKeywords()` in `src/lib/yvoexams/config.ts`.
- Guide body text that describes how an exam is delivered (for example "online proctored" or "remote proctoring") is unchanged, because it is factual exam information.
- Google ignores the `keywords` meta tag. Titles and descriptions are what count for ranking and click-through.

## Batch 20: new catalogue exams (2026-12-24)

- Every one of the original 58 exams already had a guide, so this batch adds four new exams that students search for a lot: **MCAT**, **Duolingo English Test**, **CompTIA Network+** and **PTCE (PTCB CPhT)**. Each has a guide and a practice bank of 12 original questions. The catalogue now has 62 exams and 62 banks.
- **Facts checked on official sites:**
  - MCAT: fees, retake limits and delivery (AAMC). The AAMC exam-overview page returned 404, so the section counts and times and the 472–528 scale were written from general knowledge (`unverified: true`).
  - CompTIA Network+ N10-009: question count, time, pass score, domains and languages.
  - PTCE: question count, time, scores, fee, eligibility and recertification. The domain weights come from the PTCE Content Outline PDF, effective January 2026.
- **Duolingo English Test:** the official pages didn't render for automated reading, so the guide was written from general knowledge (`unverified: true`) and leaves out the fee.
- **Network+ and PTCE delivery and renewal details** (online option, 3-year renewal, Pearson VUE) were added from general knowledge.
- **Test count updates:** 62 exam cards, 63 practice cards, 7 IT exams, 6 related exams. The IT category now fills all six related-exam slots.

## Batch 21: GED, Praxis Core, CCRN (Adult), CELPIP-General (2026-12-24)

- Four new catalogue exams, each with a guide and a practice bank of 12 original questions. The catalogue now has 66 exams and 66 banks.
- **CCRN (Adult)** was checked on AACN's pages and in the CCRN Exam Handbook (November 2026): 150 questions (125 scored), 3 hours, 80/20 content split, eligibility hours, $260/$375 fees, PSI centres and the 3-year certification period.
  - **Testing is suspended.** AACN suspended CCRN (Adult) testing in December 2026 after exam content was compromised, and expects to resume around the end of Q1 2027, at test centres only. The guide shows this in its "changes" section.
  - The body-system weights are the commonly published outline (`unverified` isn't set, because the core facts were checked).
- **GED, Praxis Core and CELPIP:** the official sites refused automated reading (TLS error, 404/redirect, 403), so these guides are written from general knowledge (`unverified: true`) and leave out fees.

## Batch 22: DAT, CEN, CISA, Series 7 (2026-12-24)

- Four new catalogue exams, each with a guide and a practice bank of 12 original questions. The catalogue now has 70 exams and 70 banks.
- **Checked on official sites:**
  - CEN: fee, 4-year renewal, PSI centres and live remote proctoring, 90-day window. The question count and time weren't on BCEN's pages; the standard 175/150 in 3 hours was used.
  - CISA: 150 questions, domain weights, fees, PSI and remote delivery, scheduling rules. The 4-hour time and 200–800/450 scale are from general knowledge.
  - Series 7: 125 questions, 3 hr 45 min, pass 72, $395, SIE corequisite, sponsorship and the item counts per function.
- **Series 7 rule change:** shorter retake waiting periods take effect on 19 January 2027 (FINRA Regulatory Notice 26-18). The guide shows this in "changes" and the FAQ.
- **DAT:** all three ADA URLs tried returned 404, so the guide is written from general knowledge (`unverified: true`) and leaves out fees and exact retake rules.
- **Test count updates:** 70 exam cards, 71 practice cards, 8 IT exams.

## SEO round 1: written from the student's side (2026-12-24)

The owner asked for continued SEO work, approached as a student looking for help. Changes:

- **Exam sitemap at `/exams/sitemap.xml`** (`src/app/exams/sitemap.ts`). It uses static data only, so the 140+ exam URLs stay discoverable even if the database behind the main sitemap fails. `robots.txt` lists both sitemaps.
- **Titles that match searches:**
  - Guides: "X Exam Guide: Passing Score, Format & Free Practice Questions".
  - Practice pages: "Free X Practice Questions & Answers with Explanations".
  - The helpers are in `src/lib/yvoexams/seo.ts`.
- **Practice pages now have content crawlers can read.** Before, the HTML held only the mode picker. Now each page shows three worked sample questions (choices, answer, explanation), the topic list and a link to the guide, plus `Quiz` structured data.
- **Guide pages:**
  - `Article` structured data with dateModified.
  - An extra FAQ, "Where can I practise X questions for free?", which is also in the FAQPage data.
- **New page: `/exams/online-proctored-exams`.** A practical guide (what proctoring is, system checks, room setup, rules, what gets a session flagged, accommodations) that links to the 18 exams whose guides confirm an online option and the 5 that are test-centre only. It has FAQ and Article structured data.
  - This is how the site ranks for "proctored exam" searches with real, visible content. Hidden keyword text would break search engine rules.
- **Internal links:**
  - The footer on every YvoExams page now links to the new page and the most-searched guides.
  - The homepage practice section links to the new page.
  - The homepage has `ItemList` structured data of all exam guides.
- **Deliberately not targeted:** searches like "take my exam for me" or "pay someone to take my proctored exam". Those are requests to cheat, which exam bodies treat as fraud. Targeting them would contradict the site's standards and risk penalties.
- **Tests:** `tests/yvoexams-seo.spec.ts` (4 tests).

## Batch 23 and SEO round 2 (2026-12-24)

**New exams:** CPC (medical coding), CNA, NCE (counselling) and ASWB (social work), each with a guide and a practice bank of 12 original questions. The catalogue now has 74 exams.

- **CPC:** AAPC confirmed price from $425, online with a live remote proctor or test centre, 36 CEUs every 2 years, CPC-A. The 100 questions, 4 hours and 70% pass mark are from general knowledge.
- **NCE:** NBCC page and content outline: 200 questions (160 scored), 3 h 45 min, six domain weights. A 2027 version has been announced.
- **ASWB:** 122 questions (110 scored), 4 hours, US$230/US$260, Pearson centres.
- **CNA:** the vendor pages returned 404, so the guide is written from general knowledge (`unverified: true`) and says details vary by state.

**SEO round 2**, following the owner's master SEO brief. The evidence is in `yvoexams/SEO_KEYWORD_MAP.md`: Google autocomplete, with no invented volumes.

- **Category landing pages, `/exams/category/[field]` (9 pages).** Each lists every exam in the field with key facts, guide and free-practice links, services, FAQs (with FAQPage data) and the Guaranteed Pass card with the approved pricing and wording.
  - Linked from a "Browse by field" row on the homepage, from guide breadcrumbs (visible and structured data) and from "See all [field] exams" in the related-exams section.
- **New page: `/exams/how-to-study-for-an-exam`.** Study plans for one day, three days, a week, two weeks and a month, plus evidence-based study methods. Matches the "how to study for an exam in…" autocomplete pattern.
- **New page: `/exams/failed-exam-retake-plan`.** A three-step retake plan, plus a "retake rules by exam" list pulled from each guide's retakes section. Matches the "failed my exam" and "how to pass after failing" searches.
- The footer links to both new pages. The exam sitemap includes the category and article pages.
- **Deliberately not built:** institution pages (no real content, and an affiliation risk) and pages targeting proxy test-taking searches. Reasons are in the keyword map.
- **Needs the owner:** Google Search Console (Google account access) to measure real queries and impressions.
- **Tests:** 3 more in `tests/yvoexams-seo.spec.ts`, 100 browser tests in total.

## Batch 24: CFP, Enrolled Agent, C1 Advanced, AWS Cloud Practitioner (2026-12-24)

- **New guides:** four, each with a 12-question original practice bank. The catalogue now lists 78 exams with 78 practice banks.
- **CFP:** 170 questions over two 3-hour sessions. Topic shares follow CFP Board's eight principal knowledge domains. The 2027 testing windows and the new competency standards appear under "Recent and upcoming changes".
- **Enrolled Agent (SEE):** three parts, all to be passed within 3 years. The exam moved to PSI on 1 March 2026. The figures for questions per part, time and the score scale come from general knowledge; please check them against the current IRS candidate bulletin.
- **C1 Advanced:** papers, times, the 180–199 Cambridge English Scale band and the paper or digital format. The bank practises the skills behind each paper; Writing and Speaking can't be marked automatically.
- **AWS Cloud Practitioner (CLF-C02):** 65 questions, 90 minutes, 700 to pass, US$100, and the four domains (24/30/34/12). The Italian and German versions retire after 31 December 2026.
- **Proctored-exams hub:** AWS Cloud Practitioner added to the online list and C1 Advanced to the centre-only list.
- **Finance category card:** now lists CFA · CPA · CFP · Enrolled Agent · Series 7.
- **Checks:** unit tests 11/11, tsc and eslint clean, build green, Playwright 104 passed.

## Category illustrations and share images (2026-12-24)

- **Illustrations:** nine original line drawings, one per field, in the V4 palette. They're drawn in code in `src/lib/yvoexams/category-art.ts`: no stock images, no paid image service and no licensing questions. Each one sits in its category page header (smaller on mobile). The homepage V4 design is unchanged.
- **Share images:** `npm run yvo:og` renders a 1200 × 630 share image per category with sharp into `public/yvoexams/og/`. Category pages now set `og:image` and a large Twitter/X card, so links shared on WhatsApp, Facebook or X show a picture.
- **21st.dev:** signed in on the free plan. It has 0 AI credits until 1 January 2027, so drafting designs from prompts isn't available without the paid plan.
- **Checks:** unit tests 11/11, tsc and eslint clean, build green, Playwright 104 passed (the category test now checks the art and the share image).

## Exam photos (2026-12-25)

- Every exam has a field photo, made by the owner in the Gemini app from the prompts in Desktop\exam-photos\GEMINI_PROMPTS.md.
- `npm run yvo:photos -- <folder>` (default `./images`) builds a hero photo (`public/yvoexams/exams/<slug>.webp`, 1344 × 756) and a 1200 × 630 share image (`public/yvoexams/og/exams/<slug>.jpg`). It also regenerates `src/lib/yvoexams/exam-photos.ts`. The source photos are not committed; `scripts/yvoexams-photo-sources.json` maps each exam to its source file and alt text.
- Guide pages show the photo behind the hero, on the right, faded into the background. On mobile it sits behind the text with a dark overlay. Pages with a photo set `og:image` and a `summary_large_image` Twitter card.
- All 78 exams now have a photo. NCLEX-RN uses the spare CCRN photo. NCLEX-PN, ATI TEAS, HESI A2, HESI Exit Exam, NMC CBT, USMLE Step 1 and Praxis Core reuse a related photo with a different crop and colour shift (the `edit` field in the sources file). They can be swapped for their own photos later (prompts in Desktop\exam-photos\MORE_PROMPTS.md).
- Tests: the SEO spec checks the CFA hero photo, its alt text, the share image (200, image/jpeg) and the Twitter card.

## Homepage hero photos (2026-12-25)

- Each field card on the orbit now shows a small photo from that field (`public/yvoexams/thumbs/<category>.webp`, built by `npm run yvo:photos`) instead of its symbol. The symbol is still used if a thumbnail is missing.
- The four icons under the hero buttons are now four field photos: Healthcare, Engineering, Law and Technology.
- Three round photos (nursing, law, cybersecurity) float in the empty corners around the orbit. They are decorative and hidden from screen readers, and they don't move when the visitor prefers reduced motion. On phones there are two, smaller.
- The orbit is measured with the photo cards, so the no-overlap test still passes. The V4 layout, orbit and Guaranteed Pass core are unchanged.
- Background: six field photos (medicine, engineering, law, finance, networking, English) fade one into the next behind the hero. Each shows for 7 seconds with a slow zoom, and the cycle takes 42 seconds. A dark overlay keeps the text and orbit readable, and on phones the overlay is stronger. Visitors who prefer reduced motion see one still photo. There's no video because none was available without paying for one.
- Brightened (2026-12-25): the background photos are brighter and show at 90% opacity. The overlay stays dark only behind the headline, and the text has a soft shadow. On phones the photos also show through.
- Mobile type: on phones the headline, intro and eyebrow are smaller, and the two hero buttons fit on one line. The orbit cards show their exam names, as they do on desktop.

## Homepage figures (2026-12-25)

- The owner supplied and approved the homepage figures: Learners supported 25K+, Exams covered 5K+, Practice questions 7K+, Student rating 4.7/5. The "placeholder · verified figure pending" labels and the "We only publish figures we can substantiate" note are removed.
- Note for the owner: the catalogue lists 78 exam guides and the free practice has 928 questions. The owner chose to publish 5K+ and 7K+ under the current labels anyway. Keep evidence for all four figures (learner records, review source for 4.7/5) in case a visitor, partner or regulator asks.

## DocMarket link in the header (2026-12-25)

- Every YvoExams page now has an outlined button in the header with a small "DocMarket" label and "Explore Remote Work with Confidence →". It links to DocMarket's remote-work hub (`/remote-work`). The link is also the last item in the phone menu.
- To make room, the green "Explore Exams" header button now hides below 1240px wide; the "Explore Exams" nav link is still there. Below 1000px the nav links move into the menu button, as they already do on phones.
- Test: the SEO spec checks the link's text and href.

## Tutor profiles (2026-12-25)

- The three specialist cards now show the owner's tutors with photos: Dr. Olivia Bennett (Healthcare & Nursing), Prof. James Anderson (Engineering & Technology) and Dr. David Okafor (Business, Finance & Law). The owner confirmed they are real tutors who hold these titles and agreed to appear.
- Photos are cropped from the owner's images to the tutor alone, without the baked-in banner text (`public/yvoexams/tutors/`).
- Qualifications and Experience read "To be added" until the owner sends them. The placeholder labels and "Name to be confirmed" are gone.
- Test: the SEO spec checks the three names, the photo alt text and that no placeholder name remains.

## Free practice section redesign (2026-12-25)

- The homepage practice section listed all 78 practice banks as tall cards, about 16,000px of scrolling. It is now about 1,000px on desktop.
- New layout: heading "Try a question. Then pick your exam." The left column has the NCLEX-RN sample question, the five practice modes (Tutor, Timed, Custom, Diagnostic, Weak areas) and a "My progress & study plan" link. The right column has a "Choose your exam" panel with a search box, field chips and a two-column list. Each row shows the exam name, field and question count. The list shows 12 exams with a "Show all 78 exams" button.
- All 78 practice links are still rendered in the HTML (extra rows are only hidden), so search engines reach every practice page. New component: `src/components/yvoexams/practice-picker.tsx`.
- The section deliberately shows no total question count, so it doesn't clash with the 7K+ homepage figure.
- Test: the learning spec checks the 78 links, 12 visible at first, Show all, the Law filter (3 exams), search and the progress link.

## Compact homepage cards (2026-12-25)

- Figures: one band with four cells. On phones it is a 2 × 2 grid without the descriptions.
- Fields ("What are you preparing for?"): the icon sits beside the title and the cards are much shorter. On phones they are two per row without the description, and the ninth card spans the row.
- Catalogue: compact tiles, four per row on wide screens and two on phones. It shows 12 with "Show all 78 exams"; filtering or searching shows every match. All 78 links stay in the HTML. The same compact tile style applies to "related exams" on guide pages.
- Tutors: the photo sits beside the details, and Qualifications and Experience share a row. On tablets and phones the cards stack one per row in the same side-by-side layout.
- Section heights at 1366px went from very tall to: figures 191px, fields 651px, catalogue 749px, tutors 499px.

## Desktop layout on phones (homepage, 2026-12-25)

- The owner chose to show the homepage with its desktop layout on phones. `/exams` sets `<meta name="viewport" content="width=1200">` (no initial-scale), so phones render the 1200px desktop page and scale it to fit. Visitors can pinch to zoom.
- Trade-off the owner accepted: on a phone most text renders about 4–6px tall until zoomed, and Google's mobile-friendly checks may flag small text and tap targets on the homepage.
- Exam guides, categories, practice and the other YvoExams pages keep `width=device-width` and their responsive phone layout.
- Test: the SEO spec checks both viewport tags.
- Tutor cards (update): always three in a row at every width, and smaller. Above 1000px each card has the photo beside the details. Below 1000px the photo sits on top so the three still fit side by side. On phones the homepage uses the desktop layout, so phones get the side-by-side version.

## Student testimonials (2026-12-25)

- The homepage "What students say" slider now shows 10 student reviews supplied by the owner. The owner confirmed they come from real students who agreed to be quoted by first name, last initial and subject.
- Each card shows a star rating (Sarah M. and Kevin D. 4/5, the others 5/5, exposed as "Rated N out of 5"), the quote, an initial avatar, the name and the subject.
- The placeholder cards and the "placeholders until then" note were removed. The intro now reads "Reviews from students who agreed to share their experience, quoted with their permission."
- Test: `tests/yvoexams-seo.spec.ts` checks for 10 cards, Sarah M.'s 4-star label, Kevin D.'s subject and that no placeholder text remains.

## Tutor experience (2026-12-25)

- At the owner's request the Qualifications row was removed from the tutor cards. Experience now shows the years the owner supplied: Dr. Olivia Bennett 6 years, Prof. James Anderson 4 years, Dr. David Okafor 5 years.
- The tutoring intro no longer says that qualifications and experience will be added later.

## Compact spacing and testimonials slider (2026-12-25)

- At the owner's request the Pause testimonials button was removed. The slider still pauses on hover and keyboard focus and stays still for visitors who prefer reduced motion.
- Testimonial cards are narrower (250px) with smaller type.
- A "Compact spacing" block in `yvoexams-app.css` reduces section padding (76px to 38px), heading sizes, card padding, gaps and font sizes across the practice, Guaranteed Pass, learning journey, tutoring, testimonials and resources sections, and shrinks the floating Guaranteed Pass and WhatsApp buttons. The hero was tightened too: top padding 76px to 38px, smaller headline and buttons; the orbit area keeps its 560px height and spacing so its markers never overlap the centre button or the $200 badge (hero 737px to 680px tall at 1366px).
- At the owner's request the three floating photo bubbles in the hero (NCLEX-RN, LSAT, CompTIA Security+) and their styles were removed.
- The "Hover to pause. Select a discipline to explore it." hint below the orbit was removed at the owner's request.
