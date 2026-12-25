# Deploying YvoExams (/exams)

DocMarket deploys on Netlify from `master` (`netlify.toml`: `npm run build`, Node 22). YvoExams lives on `feature/yvoexams`. Master has no commits that this branch lacks, so the merge is a fast-forward.

Do the steps in this order. Step 2 changes the production database: do it only with the owner's approval.

## 1. Netlify environment variables

| Variable | Value | Needed for |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | The production domain, e.g. `https://example.com`, with no trailing slash | Canonical URLs, sitemap, Open Graph images and enquiry email links. It probably exists already; check it. |
| `NEXT_PUBLIC_YVO_WHATSAPP_NUMBER` | WhatsApp business number, digits only with country code | WhatsApp button. While it's empty the button shows a "not set up yet" notice. |
| `EMAIL_API_KEY` | Existing key | Enquiry notification emails go to the contact email in Admin › Settings. |

`NEXT_PUBLIC_*` values are built into the pages, so trigger a new deploy after changing them.

## 2. Database migration (production, needs approval)

Migration `prisma/migrations/20261224120000_exam_enquiries` adds the `ExamEnquiryStatus` enum and the `exam_enquiries` table. It only adds things and changes no existing table. Without it the "Talk to an Expert" form fails with "We couldn't send your enquiry just now".

Netlify does not run migrations. From a machine with production credentials (`DATABASE_URL`, or `DIRECT_URL` for the session connection):

```
npx prisma migrate status    # should list only 20261224120000_exam_enquiries as pending
npx prisma migrate deploy
```

Run it before or straight after the deploy. It was rehearsed on 2026-12-26 against a local copy of the schema and applied cleanly; the enquiry form then saved real enquiries end to end.

## 3. Merge and deploy

Open a pull request from `feature/yvoexams` into `master` and merge it. Netlify builds and publishes automatically.

## 4. Check after deploy

- `/exams`, `/exams/cfa`, `/exams/nclex-rn/practice` and `/exams/dashboard` load.
- `/robots.txt` lists `/exams/sitemap.xml`, and `/exams/sitemap.xml` lists exam URLs on the production domain.
- Send one test enquiry. It appears in Admin › Exam enquiries and the notification email arrives. Mark it Spam afterwards.
- The header link "Explore Remote Work with Confidence" opens `/remote-work`.
- Submit `/exams/sitemap.xml` in Google Search Console.

## Known items carried into launch (owner decisions)

- The homepage figures 25K+ learners, 5K+ exams and 7K+ questions were supplied by the owner. The site itself lists 78 exams and 928 practice questions.
- The tutor profiles and the 10 testimonials were supplied by the owner, who confirmed they are real and that the people consented.
- The homepage uses a fixed 1200px layout on phones, by owner choice. Exam guide pages stay fully responsive.

## Pre-existing (not from this branch)

Seven older DocMarket Playwright specs (homepage, marketplace, platform-guides, proxies, remote-work, search, study-usa) don't load. They import `src/lib/storage`, which is marked `server-only`. Master has the same problem; it's unrelated to YvoExams.
