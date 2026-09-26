import type { PrismaClient } from "../src/generated/prisma/client.js";
import { DEFAULT_LANDING } from "../src/lib/remote-work-config.js";

// Initial catalog supplied by the project owner. Runtime pages never import this.
// New profiles stay drafts until their links, policies and content are reviewed.
const CATEGORIES = [
  ["AI Training & Data Annotation", "ai-training-data-annotation", "Outlier|DataAnnotation|TELUS Digital AI|Appen|Welocalize|OneForma|Toloka|Clickworker|RWS|Scale AI|Remotasks|Invisible Technologies"],
  ["Surveys & Market Research", "surveys-market-research", "Prolific|User Interviews|Respondent|CloudResearch Connect|YouGov|Swagbucks|Branded Surveys|LifePoints|Ipsos i-Say|Toluna|Pinecone Research"],
  ["Chat & Content Moderation", "chat-content-moderation", "ModSquad|TELUS Digital|TaskUs|Concentrix|Foundever|SupportYourApp|The Social Element"],
  ["Academic Writing, Editing & Research", "academic-writing-editing-research", "Study.com|Studypool|Course Hero|Chegg|Scribbr|WriterAccess|Editage|Kolabtree|Upwork|Fiverr"],
  ["Freelancing", "freelancing", "Upwork|Fiverr|Freelancer|PeoplePerHour|Guru|Contra|Toptal|99designs"],
  ["Remote Jobs", "remote-jobs", "LinkedIn|Indeed|We Work Remotely|Remote OK|FlexJobs|Wellfound|Remote.co|Working Nomads|Himalayas|Jobspresso"],
  ["Software & Tech Work", "software-tech-work", "Toptal|Arc|Gun.io|Lemon.io|Upwork|Contra|Braintrust|Wellfound"],
  ["Customer Support & Virtual Assistance", "customer-support-virtual-assistance", "Concentrix|Foundever|TaskUs|ModSquad|Working Solutions|Liveops|SupportYourApp|BELAY"],
  ["Transcription, Captioning & Translation", "transcription-captioning-translation", "Rev|TranscribeMe|GoTranscript|Scribie|Gengo|Unbabel|OneForma|RWS"],
  ["User Testing & Product Research", "user-testing-product-research", "UserTesting|Userlytics|Userbrain|Trymata|Respondent|User Interviews|PlaytestCloud"],
  ["Gaming & App Testing", "gaming-app-testing", "PlaytestCloud|UserTesting|BetaTesting|uTest|Test IO|Testbirds"],
  ["Creative & Digital Content", "creative-digital-content", "Shutterstock|Adobe Stock|Freepik Contributor|Canva Creators|Envato|99designs|DesignCrowd"],
  ["Online Teaching & Tutoring", "online-teaching-tutoring", "Preply|Cambly|italki|VIPKid|Outschool|AmazingTalker|Superprof|Wyzant"],
  ["E-commerce & Online Selling", "ecommerce-online-selling", "Amazon|Etsy|eBay|Shopify|Jumia|Facebook Marketplace|Depop|Redbubble"],
  ["Social Media & Content Creation", "social-media-content-creation", "YouTube|TikTok|Instagram|Patreon|Substack|Medium|Ko-fi"],
] as const;

export async function seedRemoteWork(prisma: PrismaClient) {
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "remote-work" } });
  if (!section.directorySettings) await prisma.section.update({ where: { id: section.id }, data: { directorySettings: DEFAULT_LANDING } });
  const platformCategories = new Map<string, string[]>();
  for (const [index, [name, slug, platforms]] of CATEGORIES.entries()) {
    const category = await prisma.guideCategory.upsert({ where: { slug }, update: {}, create: {
      name, slug, sectionId: section.id, isDirectory: true, isActive: true, displayOrder: index + 1,
      shortDescription: `Explore ${name.toLowerCase()} platforms and practical guides.`,
      description: slug === "academic-writing-editing-research" ? "Tutoring, editing, proofreading, research assistance and citation support that help people learn. This category excludes impersonation, plagiarism and completing assessed work for students." : `Discover platforms and educational resources for ${name.toLowerCase()}. Check each provider's official information for current eligibility and opportunities.`,
    } });
    for (const platform of platforms.split("|")) platformCategories.set(platform, [...(platformCategories.get(platform) || []), category.id]);
  }
  const existing = await prisma.platform.findMany({ include: { categories: { select: { id: true } } } });
  const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  let created = 0;
  let linked = 0;
  for (const [index, [name, ids]] of [...platformCategories.entries()].entries()) {
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const old = existing.find((p) => normalize(p.name) === normalize(name) || p.slug === base || p.slug === `${base}-directory`);
    if (old) {
      if (!old.categories.length) { await prisma.platform.update({ where: { id: old.id }, data: { categories: { connect: ids.map((id) => ({ id })) } } }); linked++; }
      continue;
    }
    const slug = existing.some((p) => p.slug === base) ? `${base}-directory` : base;
    await prisma.platform.create({ data: {
      name, slug, sectionId: section.id, kind: "REMOTE_WORK", status: "DRAFT", displayOrder: index + 1,
      availabilityStatus: "CHECK_OFFICIAL", categories: { connect: ids.map((id) => ({ id })) },
    } });
    created++;
  }
  console.log(`Remote Work: ${CATEGORIES.length} categories, ${platformCategories.size} unique requested platforms; ${created} new drafts, ${linked} existing profiles linked. Existing editorial content preserved.`);
}
