import "dotenv/config";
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

const GUIDES: {
  slug: string;
  title: string;
  section: string;
  short: string;
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  minutes: number;
  featured?: boolean;
  platform?: string;
  content: string;
}[] = [
  {
    slug: "how-to-apply-for-fafsa",
    title: "How to apply for FAFSA",
    section: "fafsa",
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
    short: "What each type of aid means and how they differ.",
    difficulty: "BEGINNER",
    minutes: 6,
    content: `## Grants\n\nMoney you generally don't repay (e.g. the federal Pell Grant). Awarded based on need.\n\n## Scholarships\n\nAlso don't repay. From schools, states, nonprofits and companies. Search official databases and your school's aid office.\n\n## Loans\n\nBorrowed money you repay with interest. Federal loans usually have better terms and protections than private loans.\n\n## Work-study\n\nA part-time job, often on campus, funded partly by the federal government. You earn a paycheck up to an award limit.\n\n## Deadlines\n\nThe federal FAFSA deadline is late in the following June, but states and schools set much earlier deadlines. Apply as early as you can.`,
  },
  {
    slug: "fafsa-account-troubleshooting",
    title: "FAFSA account & application troubleshooting",
    section: "fafsa",
    short: "Locked account, login problems, corrections and appeals.",
    difficulty: "BEGINNER",
    minutes: 7,
    content: `## Can't log in\n\nUse the "Forgot username/password" tools on the official site. Make sure your name and SSN match your Social Security record.\n\n## Identity verification problems\n\nIf your identity can't be matched, you may be asked to verify by mail or phone. Follow the official instructions exactly and use documents that match your legal name.\n\n## Application corrections\n\nLog back in and choose "Make a correction." Fix the wrong field and resubmit.\n\n## Special circumstances\n\nIf your family's finances changed (job loss, medical costs), contact each school's financial aid office and ask about a "professional judgment" review.\n\n## Getting help\n\nCall the Federal Student Aid Information Center or use the official contact form. Don't pay a third party to "unlock" anything — legitimate help is free.`,
  },
  {
    slug: "how-to-start-selling-online",
    title: "How to start selling on an online marketplace",
    section: "marketplace",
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
    short: "KYC, business verification, tax info and address checks — and how to pass them.",
    difficulty: "INTERMEDIATE",
    minutes: 8,
    content: `## Why verification exists\n\nMarketplaces must confirm sellers are real to prevent fraud and meet the law.\n\n## What's typically required\n\n- Government ID matching your account name\n- Business registration details (if selling as a business)\n- Tax identification number\n- Proof of address (a recent utility bill or bank statement)\n- A bank account in your or your business's name\n\n## Passing the check\n\nUse current, unedited documents where the name and address match your account exactly. Photograph documents flat, in good light, with all four corners visible.\n\n## If it fails\n\nRead the reason, fix the specific issue (blurry scan, expired ID, mismatched name) and resubmit. If you believe it's an error, use the official appeal process.`,
  },
  {
    slug: "how-to-complete-kyc",
    title: "How to complete KYC / identity verification",
    section: "verification",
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
    short: "How to prepare for reasoning, writing and coding assessments.",
    difficulty: "INTERMEDIATE",
    minutes: 10,
    content: `## Reasoning tests\n\nPractice reading a prompt carefully, identifying assumptions, and structuring a clear argument. Time yourself.\n\n## Writing assessments\n\nFocus on clarity, correct grammar, and directly answering the question. Outline before you write.\n\n## Coding assessments\n\nReview core data structures and algorithms, practice on public problem sets, and read each spec twice before coding.\n\n## On the day\n\nQuiet room, stable internet, read instructions fully, manage your time, and submit your own original work.\n\n> These guides teach concepts and strategy. They never contain answers to active assessments.`,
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
    const row = await prisma.section.upsert({
      where: { slug: s.slug },
      update: {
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
    await prisma.guide.upsert({
      where: { slug: g.slug },
      update: {},
      create: {
        slug: g.slug,
        title: g.title,
        shortDescription: g.short,
        content: g.content,
        sectionId: sectionIds[g.section],
        platformId: g.platform ? platformIds[g.platform] : null,
        authorName: "Pathwise Team",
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
    update: {},
    create: {
      id: "default",
      siteName: "Pathwise",
      tagline: "Navigate the online world with confidence.",
      currency: "USD",
      contactEmail: "support@pathwise.example",
    },
  });

  const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@pathwise.local";
  const adminPw = process.env.ADMIN_BOOTSTRAP_PASSWORD || "ChangeMe!2026";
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
  console.log(`Admin: ${adminEmail} / ${adminPw}`);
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
