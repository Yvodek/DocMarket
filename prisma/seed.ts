import { seedStudyUSA } from "./study-usa-seed.js";
import { seedMarketplace } from "./marketplace-seed.js";
import "dotenv/config";
import { FAFSA_ADDITIONAL_CATEGORIES } from "./fafsa-categories.js";
import { seedRemoteWork } from "./remote-work-seed.js";
import { randomBytes, scrypt } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

function scryptAsync(pw: string, salt: Buffer, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(pw, salt, keylen, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, dk) => {
      if (err) reject(err);
      else resolve(dk as Buffer);
    });
  });
}

async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const dk = await scryptAsync(pw.normalize("NFKC"), salt, 64);
  return ["scrypt", 16384, 8, 1, salt.toString("base64"), dk.toString("base64")].join("$");
}

const SECTIONS = [
  { slug: "fafsa", name: "FAFSA", tagline: "Apply for U.S. federal student aid, step by step.", iconKey: "GraduationCap", hints: ["FAFSA application", "school acceptance", "grants vs loans"] },
  { slug: "marketplace", name: "Marketplace", tagline: "Legitimately set up and run an online marketplace business.", iconKey: "Store", hints: ["marketplace setup", "product research", "seller verification"] },
  { slug: "remote-work", name: "Remote Work", tagline: "Find and apply to legitimate online work.", iconKey: "Laptop2", hints: ["Outlier", "Handshake", "chat moderation"] },
  { slug: "verification", name: "Verification & Compliance", tagline: "Pass identity/KYC checks the right way.", iconKey: "ShieldCheck", hints: ["KYC verification", "document rejected", "name mismatch"] },
  { slug: "withdrawals", name: "Withdrawal & Banking", tagline: "Legitimate ways to receive and withdraw funds.", iconKey: "Landmark", hints: ["payment methods", "bank withdrawal", "processing times"] },
  { slug: "proxies", name: "Proxies & Privacy", tagline: "Networking and privacy education.", iconKey: "Globe2", hints: ["proxy vs VPN", "residential proxy", "browser privacy"] },
  { slug: "escrow", name: "Escrow Services", tagline: "How escrow protects buyers and sellers.", iconKey: "HandCoins", hints: ["how escrow works", "escrow fees", "dispute resolution"] },
  { slug: "classes", name: "Classes", tagline: "Book live training sessions.", iconKey: "GraduationCap", hints: ["book a class", "FAFSA class", "freelancing class"] },
  { slug: "guides", name: "Guides", tagline: "Every step-by-step guide.", iconKey: "BookOpen", hints: ["how to apply", "getting started", "troubleshooting"] },
  { slug: "resources", name: "Resources", tagline: "Reviewed directory of tools and platforms.", iconKey: "Library", hints: ["banks", "payment processors", "escrow providers"] },
];

const GUIDE_CATEGORIES: {
  slug: string;
  name: string;
  section: string;
  description: string;
}[] = [
  { slug: "fafsa-how-to-apply", name: "How to apply", section: "fafsa", description: "Create your StudentAid.gov account and complete every section of the FAFSA correctly." },
  { slug: "fafsa-choosing-a-school", name: "Choosing a school", section: "fafsa", description: "How admission and aid eligibility work, using public College Scorecard and IPEDS data." },
  { slug: "fafsa-deadlines", name: "Deadlines & timeline", section: "fafsa", description: "Federal, state and school deadlines, and what happens after you submit." },
  { slug: "fafsa-refunds", name: "Aid refunds", section: "fafsa", description: "How disbursement works, setting up direct deposit, and typical timelines." },
  ...FAFSA_ADDITIONAL_CATEGORIES.map((category) => ({ ...category, section: "fafsa" })),
  { slug: "marketplace-getting-started", name: "Getting started", section: "marketplace", description: "Open a compliant seller account and get your first listings live." },
  { slug: "marketplace-product-research", name: "Product research", section: "marketplace", description: "Reading category demand, pricing, seasonality and competition — the legitimate way." },
  { slug: "marketplace-fulfilment", name: "Listings & fulfilment", section: "marketplace", description: "Listing quality, shipping options, returns and keeping account health green." },
  { slug: "marketplace-payouts", name: "Payouts", section: "marketplace", description: "Payout methods, holds and reserves, fees and tax basics for sellers." },
  { slug: "remote-applying", name: "How to apply", section: "remote-work", description: "Build a strong application for online work platforms." },
  { slug: "remote-assessment-prep", name: "Assessment prep", section: "remote-work", description: "What platform assessments test and how to prepare — preparation, not answer keys." },
  { slug: "remote-payouts", name: "Getting paid", section: "remote-work", description: "Payout methods, schedules and fees for online work." },
  { slug: "verification-how-it-works", name: "How it works", section: "verification", description: "What identity (KYC) checks run, and why platforms require them." },
  { slug: "verification-documents", name: "Your documents", section: "verification", description: "Valid, unexpired ID; a clear photo with no glare; matching name and address." },
  { slug: "verification-liveness", name: "Liveness & selfie checks", section: "verification", description: "Passing the selfie / liveness step with your own face and good lighting." },
  { slug: "verification-troubleshooting", name: "Troubleshooting", section: "verification", description: "Common rejection reasons, how to appeal and how to reach support." },
];

const GUIDES: {
  slug: string;
  title: string;
  section: string;
  short: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  minutes: number;
  featured?: boolean;
  platform?: string;
  category?: string;
  content: string;
}[] = [
  {
    slug: "how-to-apply-for-fafsa",
    title: "How to apply for FAFSA",
    section: "fafsa",
    category: "fafsa-how-to-apply",
    short: "A clear walkthrough of the Free Application for Federal Student Aid.",
    difficulty: "BEGINNER",
    minutes: 9,
    featured: true,
    content: `## Before you start\n\nThe FAFSA is the official U.S. federal form for student aid. It is always free. Start at the official site: [studentaid.gov](https://studentaid.gov).\n\n## Step 1 — Check eligibility\n\n- Be a U.S. citizen or eligible noncitizen\n- Have a valid Social Security number (with limited exceptions)\n- Be enrolled or accepted in an eligible program\n\n## Step 2 — Gather your information\n\nYou'll need your SSN, federal tax return, records of untaxed income, and bank/investment balances. A contributor (usually a parent) may also need to provide information.\n\n## Step 3 — Create your account\n\nCreate a StudentAid.gov account (an "FSA ID"). Use your own legal name and accurate details — this account verifies your identity for the whole aid process.\n\n## Step 4 — Complete the form\n\nWork through each section carefully. Answer honestly; the form is cross-checked against IRS and SSA records.\n\n## Step 5 — Add schools\n\nList every school you're considering. Schools use your FAFSA to build your aid offer.\n\n## Step 6 — Review and submit\n\nDouble-check names, dates and dollar amounts. Submit and save your confirmation.\n\n## Step 7 — Next steps\n\nWatch for your FAFSA Submission Summary, respond to any school requests, and compare aid offers before accepting.\n\n> If something is wrong, you can log back in and make a correction. Never submit false information — it's a federal offense.`,
  },
  {
    slug: "understanding-financial-aid",
    title: "Grants, scholarships, loans and work-study",
    section: "fafsa",
    category: "fafsa-how-to-apply",
    short: "What each type of aid means and how they differ.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## Grants\n\nMoney you generally don't repay (e.g. the federal Pell Grant). Awarded based on need.\n\n## Scholarships\n\nAlso don't repay. From schools, states, nonprofits and companies. Search official databases and your school's aid office.\n\n## Loans\n\nBorrowed money you repay with interest. Federal loans usually have better terms and protections than private loans.\n\n## Work-study\n\nA part-time job, often on campus, funded partly by the federal government. You earn a paycheck up to an award limit.\n\n## Deadlines\n\nThe federal FAFSA deadline is late in the following June, but states and schools set much earlier deadlines. Apply as early as you can.`,
  },
  {
    slug: "fafsa-account-troubleshooting",
    title: "FAFSA account & application troubleshooting",
    section: "fafsa",
    category: "fafsa-how-to-apply",
    short: "Locked account, login problems, corrections and appeals.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## Can't log in\n\nUse the "Forgot username/password" tools on the official site. Make sure your name and SSN match your Social Security record.\n\n## Identity verification problems\n\nIf your identity can't be matched, you may be asked to verify by mail or phone. Follow the official instructions exactly and use documents that match your legal name.\n\n## Application corrections\n\nLog back in and choose "Make a correction." Fix the wrong field and resubmit.\n\n## Special circumstances\n\nIf your family's finances changed (job loss, medical costs), contact each school's financial aid office and ask about a "professional judgment" review.\n\n## Getting help\n\nCall the Federal Student Aid Information Center or use the official contact form. Don't pay a third party to "unlock" anything — legitimate help is free.`,
  },
  {
    slug: "how-to-start-selling-online",
    title: "How to start selling on an online marketplace",
    section: "marketplace",
    category: "marketplace-getting-started",
    short: "Choose a marketplace, open a compliant seller account and list your first product.",
    difficulty: "BEGINNER",
    minutes: 12,
    featured: true,
    content: `## Choose a marketplace\n\nPick one that fits your product, region and fees. Read its seller policies before you commit.\n\n## Open a seller account\n\nRegister with your real name and business details. You'll typically provide tax information, a bank account and ID for verification.\n\n## Pick products\n\nStart with items you can source reliably and ship on time. Check demand, competition and margins.\n\n## Create listings\n\n- Clear, well-lit photos on a plain background\n- A specific, keyword-rich title\n- An honest description with dimensions and materials\n- Competitive but sustainable pricing\n\n## Shipping and service\n\nSet realistic handling times, use tracked shipping, and respond to buyers quickly. A clear return policy builds trust.\n\n## Stay compliant\n\nFollow the marketplace's rules on prohibited items, authenticity and tax collection. Verification exists to protect buyers — complete it with accurate documents.`,
  },
  {
    slug: "seller-verification-explained",
    title: "Seller verification: what marketplaces actually check",
    section: "marketplace",
    category: "marketplace-getting-started",
    short: "KYC, business verification, tax info and address checks — and how to pass them.",
    difficulty: "INTERMEDIATE",
    minutes: 8,
    content: `## Why verification exists\n\nMarketplaces must confirm sellers are real to prevent fraud and meet the law.\n\n## What's typically required\n\n- Government ID matching your account name\n- Business registration details (if selling as a business)\n- Tax identification number\n- Proof of address (a recent utility bill or bank statement)\n- A bank account in your or your business's name\n\n## Passing the check\n\nUse current, unedited documents where the name and address match your account exactly. Photograph documents flat, in good light, with all four corners visible.\n\n## If it fails\n\nRead the reason, fix the specific issue (blurry scan, expired ID, mismatched name) and resubmit. If you believe it's an error, use the official appeal process.`,
  },
  {
    slug: "how-to-complete-kyc",
    title: "How to complete KYC / identity verification",
    section: "verification",
    category: "verification-how-it-works",
    short: "Accurate info, valid documents, clean photos, and what to do if it fails.",
    difficulty: "BEGINNER",
    minutes: 7,
    featured: true,
    content: `## Use accurate information\n\nEnter your legal name, date of birth and address exactly as they appear on your ID.\n\n## Use valid documents\n\nA current passport, driver's license or national ID card. It must not be expired.\n\n## Take a clean photo or scan\n\n- Flat surface, no glare, all corners visible\n- Fill the frame; keep it in focus\n- No filters, edits or covered fields\n\n## Selfie / liveness check\n\nGood lighting, plain background, follow the on-screen prompts (turn head, blink). Remove hats and sunglasses.\n\n## If verification fails\n\nCheck the stated reason: name mismatch, blurry document, expired ID, or a possible duplicate account. Fix that one issue and retry, or use the platform's appeal process.\n\n> Never use someone else's identity or a fake document. Verification is a legal requirement — bypassing it is fraud.`,
  },
  {
    slug: "verification-troubleshooting",
    title: "Verification troubleshooting",
    section: "verification",
    category: "verification-troubleshooting",
    short: "Document rejected, name/address mismatch, liveness failures and appeals.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## Document rejected\n\nUsually a photo-quality problem. Re-scan flat, in daylight, no glare.\n\n## Name mismatch\n\nYour account name must match your ID. If you changed your name, update the account or provide the legal name-change document.\n\n## Address mismatch\n\nUse a proof-of-address document from the last 90 days that shows the same address as your account.\n\n## Liveness / selfie failure\n\nBrighter light, plain wall, steady phone, follow prompts slowly.\n\n## Duplicate account\n\nContact support to merge or close the extra account — don't create another one.\n\n## Appeal\n\nEvery major platform has an appeal or re-review path. Submit it with a short, factual explanation.`,
  },
  {
    slug: "payment-methods-and-withdrawals",
    title: "Payment methods & withdrawals explained",
    section: "withdrawals",
    short: "Bank transfer, processors, fees, timing and common problems.",
    difficulty: "BEGINNER",
    minutes: 8,
    content: `## Common payout methods\n\n- Direct bank transfer (ACH / SEPA / local rails)\n- Payment processors (e.g. PayPal, Wise, Payoneer)\n- Debit card payout, where supported\n\n## What affects timing\n\nVerification status, weekends/holidays, first-payout holds, and the method itself. Bank transfers often take 1–5 business days.\n\n## Fees\n\nWatch for fixed withdrawal fees, percentage fees, and currency-conversion spreads. Compare the all-in cost.\n\n## Common problems\n\n- Name on the bank account doesn't match your profile\n- Unverified account\n- Minimum withdrawal not met\n- Wrong account or routing number\n\nFix the specific issue and contact the platform's support with your payout reference.`,
  },
  {
    slug: "how-escrow-works",
    title: "How escrow works",
    section: "escrow",
    short: "A neutral third party holds funds until both sides meet their obligations.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## The idea\n\nEscrow reduces risk in a transaction between people who don't fully trust each other.\n\n## The flow\n\n1. Buyer and seller agree on terms\n2. Buyer sends payment to the escrow service (not the seller)\n3. Seller delivers the goods or work\n4. Buyer inspects and approves\n5. Escrow releases the funds to the seller\n\n## Protections\n\n- Buyer: funds aren't released until you approve\n- Seller: you know the money is really there before you ship or build\n\n## Fees & disputes\n\nExpect a small percentage fee, split or paid by one party. If there's a disagreement, the service runs a defined dispute process.\n\n> Always read the provider's current terms yourself before relying on them.`,
  },
  {
    slug: "proxy-vs-vpn",
    title: "Proxy vs VPN: what's the difference?",
    section: "proxies",
    short: "Two different privacy tools, and when each is used legitimately.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## What a proxy is\n\nA server that forwards your web requests, so the destination sees the proxy's IP instead of yours. Types include datacenter, residential and mobile proxies.\n\n## What a VPN is\n\nAn encrypted tunnel for **all** your device's traffic to a VPN server. It protects data on untrusted networks and hides your IP from sites.\n\n## Legitimate uses\n\n- Protecting privacy on public Wi-Fi\n- Security research and testing your own systems\n- Accessing your own resources remotely\n- Load testing and analytics with permission\n\n## Not okay\n\nUsing either tool to evade bans, bypass identity verification, create fake accounts or hide unlawful activity. That violates platform rules and often the law.`,
  },
  {
    slug: "outlier-how-to-apply",
    title: "Outlier: how to apply",
    section: "remote-work",
    platform: "outlier",
    category: "remote-applying",
    short: "Create an account, complete your profile and take the assessments.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## 1. Visit the official site\n\nGo to Outlier's official website and start the sign-up.\n\n## 2. Create an account\n\nUse your real name and a working email.\n\n## 3. Complete your profile\n\nAdd your education, subject expertise and languages accurately.\n\n## 4. Take the assessments\n\nYou'll be asked to complete skills assessments in your chosen domains. Prepare by reviewing the fundamentals — see the assessment prep guides.\n\n## 5. Onboarding\n\nIf you pass, complete any onboarding steps and start with available projects.\n\n> Submit only your own work and honest information. Never share or use leaked assessment answers.`,
  },
  {
    slug: "assessment-preparation-basics",
    title: "Assessment preparation: general strategies",
    section: "remote-work",
    platform: "outlier",
    category: "remote-assessment-prep",
    short: "How to prepare for reasoning, writing and coding assessments.",
    difficulty: "INTERMEDIATE",
    minutes: 10,
    content: `## Reasoning tests\n\nPractice reading a prompt carefully, identifying assumptions, and structuring a clear argument. Time yourself.\n\n## Writing assessments\n\nFocus on clarity, correct grammar, and directly answering the question. Outline before you write.\n\n## Coding assessments\n\nReview core data structures and algorithms, practice on public problem sets, and read each spec twice before coding.\n\n## On the day\n\nQuiet room, stable internet, read instructions fully, manage your time, and submit your own original work.\n\n> These guides teach concepts and strategy. They never contain answers to active assessments.`,
  },
  {
    slug: "comparing-colleges-acceptance-cost-and-aid",
    title: "Comparing colleges: acceptance rates, cost and aid",
    section: "fafsa",
    category: "fafsa-choosing-a-school",
    short: "Use public data to compare schools on admission odds, price and typical aid.",
    difficulty: "BEGINNER",
    minutes: 8,
    content: `## Start with official data\n\nTwo free U.S. government tools cover most of what you need:\n\n- **College Scorecard** (collegescorecard.ed.gov) — acceptance rate, average net price, typical aid, graduation rate and post-enrolment earnings\n- **College Navigator** (nces.ed.gov/collegenavigator) — the underlying IPEDS data for every accredited school\n\n## Read acceptance rate in context\n\nA high acceptance rate means more applicants are admitted — it does **not** mean requirements are skipped. Look at the middle-50% test scores and GPA to judge your own fit.\n\n## Compare *net* price, not sticker price\n\nNet price is cost after grants and scholarships. Scorecard shows average net price by family income band. A pricier school can end up cheaper after aid.\n\n## Look at aid patterns\n\nCheck the share of students receiving grant aid and the average amount. Schools that meet a high percentage of demonstrated need leave you borrowing less.\n\n## Build a balanced list\n\nMix schools where your profile is above, around and below the typical admitted student. Apply for financial aid at every one — your FAFSA goes to all of them.`,
  },
  {
    slug: "how-student-aid-refunds-reach-your-bank",
    title: "How student-aid refunds reach your bank",
    section: "fafsa",
    category: "fafsa-refunds",
    short: "Disbursement, credit balances, choosing a refund method and timelines.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## What a refund is\n\nYour school applies aid to tuition, fees and (if applicable) on-campus housing first. If aid exceeds those charges, the leftover — the **credit balance** — is refunded to you for other education costs.\n\n## Disbursement timing\n\nAid usually disburses at or just after the start of each term, often after an add/drop date. Federal rules require schools to pay a credit balance within 14 days of it appearing.\n\n## Choosing how you're paid\n\nMost schools let you pick:\n\n- **Direct deposit** to your own bank account — fastest, and what most students choose\n- A paper check mailed to you\n- A school-partnered account (compare its fees against a normal checking account first)\n\nEnter your account and routing number carefully in the school's student portal.\n\n## Use a legitimate account in your name\n\nThe bank account must belong to you. A normal checking account at an established bank or credit union is fine; there's no special "aid account" you need.\n\n## If a refund is late or wrong\n\nContact the bursar/student accounts office with your student ID and the disbursement date. Common causes: unverified FAFSA, missing enrolment level, or an incorrect account number.`,
  },
  {
    slug: "researching-what-to-sell-online",
    title: "Researching what to sell online",
    section: "marketplace",
    category: "marketplace-product-research",
    short: "Judge demand, competition, margin and seasonality before you buy stock.",
    difficulty: "INTERMEDIATE",
    minutes: 9,
    content: `## Demand signals\n\n- Marketplace search-volume and "best seller" rankings in a category\n- Google Trends for the product term over 12 months\n- Number of recent reviews on top listings (a proxy for sales velocity)\n\n## Competition\n\nCount the established sellers on page one and read their reviews. Gaps in size, colour, bundle or shipping speed are where a new seller can compete.\n\n## Margin maths\n\nWork out: selling price − product cost − marketplace fees − payment fees − shipping − returns allowance. If the result isn't comfortably positive at a realistic price, move on.\n\n## Seasonality\n\nSome products spike (holidays, back-to-school, summer). Plan stock and cash flow around the curve, and don't launch a seasonal item at the end of its season.\n\n## Compliance check\n\nBefore committing: is the item restricted or gated on that marketplace? Do you have permission to use the brand/images? Are there safety or labelling rules? Sell only genuine goods you're authorised to list.`,
  },
  {
    slug: "how-marketplace-payouts-work",
    title: "How marketplace payouts work",
    section: "marketplace",
    category: "marketplace-payouts",
    short: "Payout schedules, reserves and holds, fees and tax reporting.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## Payout schedule\n\nMarketplaces batch your sales and pay out on a cycle — often every 1–2 weeks, sometimes daily once you're established. Funds settle to the bank account on your verified seller profile.\n\n## Reserves and holds\n\nNew sellers commonly have a **payment reserve**: a portion of sales held for a set period (e.g. until 7 days after delivery) to cover refunds and disputes. This shrinks as your track record grows.\n\n## Fees that come out first\n\nReferral/commission fees, fulfilment or shipping-label fees, subscription fees and advertising costs are deducted before payout. Your statement itemises them.\n\n## Tax reporting\n\nMany marketplaces report your gross sales to tax authorities once you pass a threshold (in the U.S., via Form 1099-K). Keep your own records of revenue and costs from day one.\n\n## Payout problems\n\nUsual causes: bank details don't match your verified name, verification incomplete, or a policy hold on the account. Resolve the specific flag in Seller settings, then contact support with your payout reference.`,
  },
  {
    slug: "building-a-strong-remote-work-application",
    title: "Building a strong remote-work application",
    section: "remote-work",
    category: "remote-applying",
    short: "Profile, samples and screening steps that get you to the assessment stage.",
    difficulty: "BEGINNER",
    minutes: 8,
    content: `## Complete the profile fully\n\nPlatforms rank and match on profile completeness. Add real education, skills, languages and time zone. Use your legal name where ID verification is involved.\n\n## Tailor your summary\n\nTwo or three sentences: what you do, the domains you know, and your availability. Match the words the platform uses for its work.\n\n## Provide honest samples\n\nWhere a writing or work sample is requested, submit your own recent work. Fabricated portfolios surface fast in the assessment and lead to removal.\n\n## Expect screening steps\n\nCommon gates: an English or language check, a short skills quiz, a guidelines comprehension test, and identity/right-to-work verification. Each exists to match you to suitable work.\n\n## After you apply\n\nMany platforms keep applications in a pool and invite you when matching projects appear. Keep your availability current and check email/spam for assessment invitations.`,
  },
  {
    slug: "how-online-work-pays",
    title: "How online work pays: methods, schedules and fees",
    section: "remote-work",
    category: "remote-payouts",
    short: "Per-task vs hourly pay, payout providers, minimums and timing.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## How work is priced\n\n- **Per task / per unit** — common for annotation, transcription and evaluation work\n- **Hourly** — tracked time, sometimes with a screenshot or activity tool\n- **Milestone** — agreed deliverables on contract platforms\n\n## Getting paid out\n\nTypical options: direct bank deposit (ACH/SEPA/local), or a payout provider such as PayPal, Wise or Payoneer that then transfers to your local bank. Choose based on fees and speed in your country.\n\n## Schedules and minimums\n\nMany platforms pay weekly or on a fixed day, once you clear a **minimum payout** (e.g. $10–$50). Some hold the first payout for a verification period.\n\n## Fees to expect\n\nPayout-provider withdrawal fees, currency-conversion spread, and sometimes a platform processing fee. Compare the all-in cost of each method before choosing.\n\n## Tax\n\nOnline earnings are usually self-employment income. Track gross pay and fees, and set money aside for tax from the start.`,
  },
  {
    slug: "which-verification-documents-are-accepted",
    title: "Which verification documents are accepted — and how to capture them",
    section: "verification",
    category: "verification-documents",
    short: "Accepted ID types, proof of address, and photographing your real documents well.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## Accepted photo ID\n\nMost platforms accept a current, unexpired: passport, national ID card, or driver's licence. It must show your photo, full legal name, date of birth and an expiry date.\n\n## Proof of address (when asked)\n\nA document from the last ~90 days showing your name and current address: a bank or card statement, a utility bill, a government letter, or a tenancy agreement. It must match the address on your account.\n\n## Capturing your document\n\n- Lay it flat on a dark, plain surface\n- Even, natural light — no flash, no glare, no shadow across the card\n- All four corners inside the frame, text sharp and readable\n- Original document only — not a photo of a screen, not a photocopy, nothing edited\n\n## If your real ID won't scan or is damaged\n\nA worn barcode or cracked card is a sign it's time to replace it. Order a replacement from the issuing authority (e.g. your DMV or passport office). There is no legitimate shortcut — a re-encoded or altered document is a forgery.\n\n## Name and detail matching\n\nThe name, date of birth and address you type must match the document exactly. If your name legally changed, upload the change document (marriage certificate, deed poll) or update your account first.`,
  },
  {
    slug: "data-annotation-how-to-apply",
    title: "Data Annotation: how to apply",
    section: "remote-work",
    platform: "data-annotation",
    category: "remote-applying",
    short: "Sign up, complete the starter tasks and pass the guidelines quiz.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## 1. Sign up on the official site\n\nRegister with your real name and a working email. Complete identity and payment verification when prompted.\n\n## 2. Fill in your skills\n\nList languages, subject areas and any specialisms (coding, medical, legal). Matching depends on this.\n\n## 3. Starter tasks and quiz\n\nYou'll usually do a small set of sample annotations and a **guidelines comprehension quiz**. It checks that you can apply written instructions consistently — not trick knowledge.\n\n## 4. Wait for project matches\n\nWork is assigned in waves as projects open. Keep your availability current.\n\n> Do your own work. Sharing task content or using multiple accounts breaks the terms and ends in removal.`,
  },
  {
    slug: "data-annotation-assessment-prep",
    title: "Data Annotation: assessment prep",
    section: "remote-work",
    platform: "data-annotation",
    category: "remote-assessment-prep",
    short: "What the guidelines quiz and sample tasks evaluate, and how to practise.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## What's being tested\n\n- **Instruction-following** — can you apply a detailed rubric exactly, including edge cases?\n- **Consistency** — would you label the same item the same way twice?\n- **Attention to detail** — catching subtle differences in text, images or audio\n\n## How to prepare\n\n- Read the full guideline document before starting, then re-read the edge-case section\n- For each sample, write down *why* the rubric points to your answer\n- Slow down on ambiguous items; note them rather than guessing\n- After practice sets, compare your labels against the worked examples and adjust\n\n## On the day\n\nQuiet space, no rush, one screen for guidelines and one for the task. Submit your own judgements — this is a skills check, not a quiz with a leaked key.`,
  },
  {
    slug: "chat-moderation-how-to-apply",
    title: "Chat Moderation: how to apply",
    section: "remote-work",
    platform: "chat-moderation",
    category: "remote-applying",
    short: "Find roles, apply through official channels and pass the policy assessment.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## Where roles are posted\n\nTrust & safety and moderation roles are hired directly by platforms and by BPO/vendor companies. Apply on the company's official careers site or a reputable job board — never pay to apply.\n\n## Your application\n\nHighlight judgement, language fluency, and any experience handling policy or sensitive content. Expect a note about exposure to difficult material.\n\n## The assessment\n\nUsually a **policy-application test**: you're given a content policy and a set of example messages, and asked what action each requires. It measures consistent, accurate application of written rules.\n\n## Next steps\n\nBackground and identity checks are common. Onboarding covers the specific policy, tools and wellbeing support.`,
  },
  {
    slug: "chat-moderation-assessment-prep",
    title: "Chat Moderation: assessment prep",
    section: "remote-work",
    platform: "chat-moderation",
    category: "remote-assessment-prep",
    short: "How to practise applying a content policy quickly and consistently.",
    difficulty: "INTERMEDIATE",
    minutes: 7,
    content: `## What's being tested\n\n- Reading a policy and mapping each rule to concrete examples\n- Choosing the correct action (allow, warn, remove, escalate) and the matching reason\n- Consistency and speed under a time limit\n- Spotting context: sarcasm, quoted content, reclaimed language\n\n## How to prepare\n\n- Take any public community-guidelines document and write your own example message for each rule, plus one borderline case\n- Practise stating a decision as *action + policy clause + one-line rationale*\n- Do timed sets, then review where you were inconsistent\n- Build a personal "edge-case" list (jokes, threats framed as hypotheticals, self-harm language) and how the policy treats each\n\n## On the day\n\nHave the policy open, decide, record the clause, move on. Judgement is yours to demonstrate — there's no answer key to find.`,
  },
  {
    slug: "transcription-how-to-apply",
    title: "Transcription: how to apply",
    section: "remote-work",
    platform: "transcription",
    category: "remote-applying",
    short: "Register, meet the equipment requirements and pass the transcription test.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## 1. Pick a platform and register\n\nUse your real name and complete verification. Check the platform pays in your country and to your preferred payout method.\n\n## 2. Equipment\n\nA reliable computer, a good headset, and a quiet room. A foot pedal and transcription software help but aren't always required.\n\n## 3. The transcription test\n\nYou'll transcribe a short audio clip to the platform's **style guide** (formatting, speaker labels, handling of unclear audio, timestamps). Accuracy and formatting matter more than speed.\n\n## 4. After joining\n\nStart with shorter, clearer files to build an accuracy score, then take on harder audio.\n\n> Submit your own transcription. Auto-generated text pasted in without correction fails quality review.`,
  },
  {
    slug: "transcription-assessment-prep",
    title: "Transcription: assessment prep",
    section: "remote-work",
    platform: "transcription",
    category: "remote-assessment-prep",
    short: "What the transcription test checks and how to practise to the style guide.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## What's being tested\n\n- **Accuracy** — every word, correct spelling, correct punctuation\n- **Formatting** — speaker labels, paragraphing, timestamps, and the platform's rules for [inaudible], [crosstalk], fillers and false starts\n- **Listening** — accents, overlapping speech, background noise\n- **Speed** — a realistic turnaround, but only after accuracy\n\n## How to prepare\n\n- Read the style guide fully and make a one-page checklist\n- Practise on free audio (podcasts, interviews); check against a published transcript where possible\n- Time your "audio minutes per hour" so you can quote realistic turnaround\n- Drill the platform's specific conventions for unclear audio and non-speech sounds\n\n## On the day\n\nGood headset, quiet room, replay unclear sections rather than guessing, and proofread against the audio once before submitting your own work.`,
  },
  {
    slug: "customer-support-how-to-apply",
    title: "Customer Support: how to apply",
    section: "remote-work",
    platform: "customer-support",
    category: "remote-applying",
    short: "Apply through official channels and pass the writing and role-play assessment.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## Where to apply\n\nRemote support roles are posted by companies directly and by outsourcing providers. Apply on official careers pages or reputable boards.\n\n## Your application\n\nShow clear written communication, patience, and any experience learning a product quickly. Include your time zone and hours.\n\n## The assessment\n\nCommonly a **writing sample** (respond to a sample ticket) and a **role-play or scenario test** (handle an upset customer, troubleshoot a basic issue). It checks tone, accuracy and structure.\n\n## Next steps\n\nExpect identity/right-to-work checks and paid training on the product and tools.`,
  },
  {
    slug: "customer-support-assessment-prep",
    title: "Customer Support: assessment prep",
    section: "remote-work",
    platform: "customer-support",
    category: "remote-assessment-prep",
    short: "How to practise ticket replies and scenario role-plays.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## What's being tested\n\n- **Tone** — warm, calm, professional, even with a frustrated customer\n- **Structure** — acknowledge, answer, give next steps, close\n- **Accuracy** — solving the actual problem, not just being polite\n- **Efficiency** — concise replies, sensible use of macros/templates without sounding robotic\n\n## How to prepare\n\n- Write replies to sample tickets: a refund request, a bug report, an angry customer, a "how do I…" question\n- Use the pattern: *empathise → confirm the issue → resolve or set expectations → next step*\n- Practise a scenario out loud: greet, ask a clarifying question, propose a fix, confirm resolution\n- Read a few public help centres to see house style\n\n## On the day\n\nRead the prompt fully, answer the real question, keep it tidy, and submit your own wording.`,
  },
  {
    slug: "handshake-profile-and-applications",
    title: "Handshake: profile and applications",
    section: "remote-work",
    platform: "handshake",
    category: "remote-applying",
    short: "Set up a complete profile and apply to roles through your school.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## 1. Sign in through your school\n\nHandshake accounts are tied to a university. Use your student email to activate yours.\n\n## 2. Complete your profile\n\nAdd your major, graduation year, skills, coursework and any work or project experience. A complete profile unlocks more employer visibility and better recommendations.\n\n## 3. Upload a tailored resume\n\nKeep it to one page, quantify results, and match keywords to the roles you want. Upload separate versions for different role types.\n\n## 4. Search and apply\n\nFilter by job type, location (including remote) and work authorisation. Apply directly; some roles route to an external site.\n\n## 5. Events and messaging\n\nJoin virtual fairs and employer sessions, and reply promptly to recruiter messages.\n\n> Everything on your profile should be accurate — employers and your career centre can see it.`,
  },
  {
    slug: "fafsa-deadlines-and-timeline",
    title: "FAFSA deadlines and what happens next",
    section: "fafsa",
    category: "fafsa-deadlines",
    short: "Federal, state and school deadlines, and the timeline after you submit.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## Three deadlines, not one\n\n- **Federal** — the FAFSA for a given school year is accepted until late June of that year, plus a short correction window\n- **State** — many states award aid first-come, first-served and close months earlier; check your state's date on studentaid.gov\n- **School** — each college sets its own priority date for institutional aid, often in the winter\n\nApply as soon as the form opens for the year. The earliest deadline that applies to you is the one that matters.\n\n## After you submit\n\n1. You get a confirmation and, a few days later, your **FAFSA Submission Summary**\n2. Schools you listed receive your data and may ask for verification documents\n3. Each school sends an aid offer once admission and aid are processed\n4. You compare offers and accept the aid you want through each school's portal\n\n## If you miss a date\n\nSubmit anyway — some federal aid (like Pell) isn't first-come, and schools can still use a late FAFSA for federal loans. Contact the aid office to ask what's still available.`,
  },
  {
    slug: "marketplace-listings-and-fulfilment",
    title: "Listings and fulfilment that keep your account healthy",
    section: "marketplace",
    category: "marketplace-fulfilment",
    short: "Listing quality, shipping choices, returns and account-health metrics.",
    difficulty: "BEGINNER",
    minutes: 8,
    content: `## Listings that convert and stay compliant\n\n- Accurate title and category — no keyword stuffing or misleading terms\n- Your own clear photos on a plain background; follow the marketplace's image rules\n- Complete item specifics (size, material, condition) so buyers aren't surprised\n- Only list items you're authorised to sell, with genuine brand information\n\n## Choosing fulfilment\n\n- **Self-ship** — most control, you buy tracked labels and hit your stated handling time\n- **Platform fulfilment** (e.g. FBA-style) — the marketplace stores and ships; fees are higher but delivery speed and buyer trust improve\n- Set realistic handling and delivery estimates and beat them\n\n## Returns\n\nPublish a clear policy within marketplace rules. Process valid returns quickly; a smooth return often keeps the customer.\n\n## Account health\n\nMarketplaces score you on late shipments, cancellations, defect rate, and policy violations. Watch the dashboard weekly and fix the metric that's slipping before it limits your account.`,
  },
  {
    slug: "passing-the-liveness-selfie-check",
    title: "Passing the liveness / selfie check",
    section: "verification",
    category: "verification-liveness",
    short: "How the selfie step works and how to pass it with your own face.",
    difficulty: "BEGINNER",
    minutes: 5,
    content: `## What the check does\n\nA liveness check confirms a real, present person — not a photo, screen or mask — and that your face matches the photo on your ID.\n\n## Get it right first time\n\n- Even, front-on lighting; no strong backlight or shadow\n- Plain background, phone steady at eye level\n- Remove hat, sunglasses and mask; move hair off your face\n- Follow the prompts fully — turn your head slowly, blink, or read the on-screen phrase\n- Use your own device camera; a dirty or cracked lens fails\n\n## If it keeps failing\n\nTry better light and a clean lens, then use the platform's retry or manual-review option. Repeated genuine failures go to a human reviewer — that's normal.\n\n> Only ever verify with your own face and your own valid ID. Using someone else's likeness or a spoof is fraud and a permanent ban.`,
  },
];

const PLATFORMS: {
  slug: string;
  name: string;
  section: string;
  tagline: string;
  workType: string;
  geo: string;
  skills: string;
  featured?: boolean;
  overview: string;
}[] = [
  { slug: "outlier", name: "Outlier", section: "remote-work", tagline: "Contribute expertise to train AI models.", workType: "AI training / evaluation", geo: "Many countries (varies by project)", skills: "Subject expertise, clear writing, sometimes coding", featured: true, overview: "Outlier connects people with subject-matter expertise to projects that review and improve AI model outputs. Work is typically project-based and remote. Requirements and pay vary by domain and are documented during sign-up." },
  { slug: "handshake", name: "Handshake", section: "remote-work", tagline: "Early-career job and internship marketplace.", workType: "Jobs & internships", geo: "Primarily U.S. students and recent grads", skills: "Varies by role", featured: true, overview: "Handshake is a platform where students and recent graduates find jobs and internships posted by employers and universities. Create a profile, search roles and apply through the official site." },
  { slug: "chat-moderation", name: "Chat Moderation", section: "remote-work", tagline: "Review user messages and enforce community rules.", workType: "Trust & safety / moderation", geo: "Global (varies by employer)", skills: "Attention to detail, judgement, language fluency", overview: "Chat and content moderation roles involve reviewing user-generated content against a policy and taking action. Roles are offered by platforms directly and by BPO/vendor companies. Expect assessments on policy application." },
  { slug: "data-annotation", name: "Data Annotation", section: "remote-work", tagline: "Label data used to train machine-learning models.", workType: "Data labeling", geo: "Global", skills: "Consistency, following guidelines, sometimes domain knowledge", overview: "Data annotation work means labeling images, text or audio according to detailed instructions. Quality and consistency matter more than speed. Onboarding usually includes a guidelines quiz." },
  { slug: "customer-support", name: "Customer Support", section: "remote-work", tagline: "Help customers by chat, email or phone.", workType: "Support", geo: "Global (role-dependent)", skills: "Communication, patience, product learning", overview: "Remote customer-support roles are offered by companies directly and by outsourcing providers. Applications typically include a writing sample and a role-play or assessment." },
  { slug: "transcription", name: "Transcription", section: "remote-work", tagline: "Turn audio into accurate text.", workType: "Transcription", geo: "Global", skills: "Fast, accurate typing; strong listening; grammar", overview: "Transcription platforms pay per audio minute or per file. Accuracy standards are strict. Most require a short transcription test to join." },
];

const RESOURCES: {
  slug: string;
  name: string;
  category: string;
  description: string;
  country?: string;
  url: string;
  fees?: string;
}[] = [
  { slug: "wise", name: "Wise", category: "PAYMENT_PROCESSOR", description: "Multi-currency account and international transfers with transparent fees.", country: "Global", url: "https://wise.com", fees: "Low % + fixed fee per transfer" },
  { slug: "ally-bank", name: "Ally Bank", category: "BANK", description: "Online-only U.S. bank with no monthly fee checking and free ACH transfers — commonly used for direct deposit of pay and student-aid refunds.", country: "US", url: "https://www.ally.com", fees: "No monthly maintenance fee" },
  { slug: "chime", name: "Chime", category: "BANK", description: "U.S. fintech account (banking services via partner banks) with early direct deposit and no monthly fee.", country: "US", url: "https://www.chime.com", fees: "No monthly fee" },
  { slug: "navy-federal", name: "Navy Federal Credit Union", category: "BANK", description: "Large U.S. credit union for military members and families; free checking and direct-deposit friendly.", country: "US", url: "https://www.navyfederal.org", fees: "No monthly fee on basic checking" },
  { slug: "monzo", name: "Monzo", category: "BANK", description: "UK app-based current account with fast transfers and clear fees.", country: "UK", url: "https://monzo.com", fees: "Free plan available" },
  { slug: "payoneer", name: "Payoneer", category: "PAYMENT_PROCESSOR", description: "Receive payments from marketplaces and clients; withdraw to a local bank.", country: "Global", url: "https://www.payoneer.com", fees: "Varies by method" },
  { slug: "paypal", name: "PayPal", category: "PAYMENT_PROCESSOR", description: "Widely accepted online payments and payouts.", country: "Global", url: "https://www.paypal.com", fees: "% + fixed per transaction" },
  { slug: "escrow-com", name: "Escrow.com", category: "ESCROW", description: "Licensed online escrow for goods, domains and services.", country: "US / Global", url: "https://www.escrow.com", fees: "Tiered % of transaction" },
  { slug: "studentaid-gov", name: "Federal Student Aid (studentaid.gov)", category: "EDUCATION", description: "The official U.S. source for the FAFSA and federal aid.", country: "US", url: "https://studentaid.gov", fees: "Free" },
  { slug: "handshake-dir", name: "Handshake", category: "REMOTE_WORK", description: "Job and internship marketplace for students and recent graduates.", country: "US", url: "https://joinhandshake.com" },
  { slug: "mullvad", name: "Mullvad VPN", category: "PROXY", description: "Privacy-focused VPN provider with a strong no-logs stance (educational listing).", country: "Global", url: "https://mullvad.net", fees: "Flat monthly" },
];

function md(min: number) {
  return min;
}

async function main() {
  console.log("Seeding sections…");
  const sectionIds: Record<string, string> = {};
  for (const [i, s] of SECTIONS.entries()) {
    const preserveStudyChild = s.slug === "fafsa" && (await prisma.section.findUnique({where:{slug:s.slug},select:{parentId:true}}))?.parentId;
    const row = await prisma.section.upsert({
      where: { slug: s.slug },
      update: preserveStudyChild ? {} : {
        name: s.name,
        tagline: s.tagline,
        iconKey: s.iconKey,
        heroSearchHints: s.hints,
        displayOrder: i + 1,
      },
      create: {
        slug: s.slug,
        name: s.name,
        tagline: s.tagline,
        iconKey: s.iconKey,
        heroSearchHints: s.hints,
        displayOrder: i + 1,
      },
    });
    sectionIds[s.slug] = row.id;
  }

  console.log("Seeding guide categories…");
  const categoryIds: Record<string, string> = {};
  for (const [i, c] of GUIDE_CATEGORIES.entries()) {
    const row = await prisma.guideCategory.upsert({
      where: { slug: c.slug },
      // Preserve taxonomy edits made in the admin when seeds run again.
      update: {},
      create: {
        slug: c.slug,
        name: c.name,
        description: c.description,
        sectionId: sectionIds[c.section],
        displayOrder: i + 1,
      },
    });
    categoryIds[c.slug] = row.id;
  }

  console.log("Seeding platforms…");
  const platformIds: Record<string, string> = {};
  for (const [i, p] of PLATFORMS.entries()) {
    const row = await prisma.platform.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        name: p.name,
        sectionId: sectionIds[p.section],
        kind: "REMOTE_WORK",
        tagline: p.tagline,
        overview: p.overview,
        workType: p.workType,
        geoAvailability: p.geo,
        skillsNeeded: p.skills,
        officialUrl: `https://www.google.com/search?q=${encodeURIComponent(p.name + " official site")}`,
        status: "PUBLISHED",
        publishedAt: new Date(),
        featured: Boolean(p.featured),
        displayOrder: i + 1,
      },
    });
    platformIds[p.slug] = row.id;
  }

  console.log("Seeding guides…");
  for (const g of GUIDES) {
    const categoryId = g.category ? (categoryIds[g.category] ?? null) : null;
    const platformId = g.platform ? (platformIds[g.platform] ?? null) : null;
    await prisma.guide.upsert({
      where: { slug: g.slug },
      // Keep structural fields in sync on re-seed without clobbering
      // any body edits made in the admin.
      update: {
        sectionId: sectionIds[g.section],
        categoryId,
        platformId,
      },
      create: {
        slug: g.slug,
        title: g.title,
        shortDescription: g.short,
        content: g.content,
        sectionId: sectionIds[g.section],
        categoryId,
        platformId,
        authorName: "DocMarket Team",
        difficulty: g.difficulty,
        readingMinutes: md(g.minutes),
        isPaid: false,
        status: "PUBLISHED",
        featured: Boolean(g.featured),
        publishedAt: new Date(),
        contentUpdatedAt: new Date(),
      },
    });
  }

  console.log("Seeding resources…");
  for (const [i, r] of RESOURCES.entries()) {
    await prisma.resource.upsert({
      where: { slug: r.slug },
      update: {},
      create: {
        slug: r.slug,
        name: r.name,
        category: r.category,
        description: r.description,
        country: r.country ?? null,
        officialUrl: r.url,
        websiteUrl: r.url,
        fees: r.fees ?? null,
        status: "PUBLISHED",
        displayOrder: i + 1,
        lastReviewedAt: new Date(),
      },
    });
  }

  console.log("Seeding instructors + classes…");
  const instr = await prisma.instructor.upsert({
    where: { slug: "j-rivera" },
    update: {},
    create: {
      slug: "j-rivera",
      name: "J. Rivera",
      expertise: "Financial aid & online business",
      bio: "Former college financial-aid advisor. Runs workshops on FAFSA and getting started online.",
    },
  });

  const classDefs = [
    { slug: "fafsa-navigation-workshop", title: "FAFSA Navigation Workshop", category: "FAFSA", price: 0, duration: 60, learn: "- Create your StudentAid.gov account\n- Complete each FAFSA section\n- Add schools and read your aid offer\n- Fix common errors" },
    { slug: "start-selling-online", title: "Start Selling Online", category: "MARKETPLACE", price: 2900, duration: 90, learn: "- Choose the right marketplace\n- Open a compliant seller account\n- Build listings that convert\n- Handle shipping and returns" },
    { slug: "pass-kyc-verification", title: "Pass KYC Verification the Right Way", category: "VERIFICATION", price: 1900, duration: 45, learn: "- Prepare valid documents\n- Photograph/scan them correctly\n- Pass liveness checks\n- Appeal a rejection" },
    { slug: "getting-started-remote-work", title: "Getting Started with Remote Work", category: "REMOTE_WORK", price: 2400, duration: 75, learn: "- Pick platforms that fit your skills\n- Build a strong application\n- Prepare for assessments\n- Understand payouts" },
  ];

  for (const c of classDefs) {
    const cls = await prisma.class.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        slug: c.slug,
        title: c.title,
        description: `A practical, live session on ${c.title.toLowerCase()}. Bring your questions.`,
        category: c.category,
        level: "BEGINNER",
        durationMinutes: c.duration,
        priceCents: c.price,
        currency: "USD",
        whatYouLearn: c.learn,
        requirements: "A laptop and a stable internet connection.",
        instructorId: instr.id,
        status: "PUBLISHED",
        featured: c.price === 0,
      },
    });
    // two upcoming sessions
    for (const days of [4, 11]) {
      const startsAt = new Date();
      startsAt.setDate(startsAt.getDate() + days);
      startsAt.setHours(17, 0, 0, 0);
      const exists = await prisma.classSession.findFirst({
        where: { classId: cls.id, startsAt },
      });
      if (!exists) {
        await prisma.classSession.create({
          data: {
            classId: cls.id,
            startsAt,
            endsAt: new Date(startsAt.getTime() + c.duration * 60000),
            seats: 20,
          },
        });
      }
    }
  }

  console.log("Seeding settings…");
  await prisma.settings.upsert({
    where: { id: "default" },
    update: { siteName: "DocMarket" },
    create: {
      id: "default",
      siteName: "DocMarket",
      tagline: "Navigate the online world with confidence.",
      currency: "USD",
      contactEmail: "support@docmarket.example",
    },
  });

  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim();
  const adminPw = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (adminEmail && adminPw) {
  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: process.env.ADMIN_BOOTSTRAP_NAME || "Site Owner",
      role: "SUPER_ADMIN",
      passwordHash: await hashPassword(adminPw),
      isActive: true,
    },
  });
  console.log("Admin bootstrap complete.");
  } else {
    console.log("Admin bootstrap skipped: set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD to create an administrator.");
  }
  await seedRemoteWork(prisma);
  await seedMarketplace(prisma);
  await seedStudyUSA(prisma);
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
