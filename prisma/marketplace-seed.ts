import type { PrismaClient } from "../src/generated/prisma/client.js";
import { MARKETPLACE_LANDING } from "../src/lib/marketplace-config.js";

const CATEGORIES = [
  ["Social Commerce", "social-commerce", "Facebook Marketplace|Instagram Shopping|TikTok / TikTok Shop|WhatsApp Business|Pinterest Shopping|YouTube Shopping"],
  ["Global Marketplaces", "global-marketplaces", "Amazon|eBay|Etsy|Walmart Marketplace|AliExpress|Temu|Rakuten|Mercari|Poshmark|Depop|Vinted|Bonanza"],
  ["Online Store Builders", "online-store-builders", "Shopify|WooCommerce|Wix|Squarespace|BigCommerce|Ecwid|Sellfy"],
  ["Print-on-Demand", "print-on-demand", "Printful|Printify|Redbubble|Gelato|Zazzle|Spreadshirt|Spring"],
  ["Wholesale & B2B", "wholesale-b2b", "Alibaba|Global Sources|Made-in-China|TradeKey|IndiaMART|Faire"],
  ["Fashion & Resale", "fashion-resale", "Vinted|Depop|Poshmark|Mercari|Grailed|Vestiaire Collective|The RealReal"],
  ["Digital Products", "digital-products", "Gumroad|Payhip|Etsy|Shopify|Podia|Teachable"],
  ["Local & Classified Marketplaces", "local-classified", "Facebook Marketplace|Jiji|Craigslist|Gumtree|OLX"],
] as const;
const NICHES = [
  ["Beauty & Personal Care", "beauty-personal-care", "Cosmetic bags, reusable applicators, grooming organizers", "People organizing their personal-care routine; validate specific needs through interviews."],
  ["Fashion & Accessories", "fashion-accessories", "Scarves, belts, jewelry storage, textile accessories", "Customers seeking a particular style, occasion or practical use."],
  ["Home & Living", "home-living", "Drawer organizers, cushion covers, desk storage", "Households seeking organization, comfort or decor for a defined space."],
  ["Fitness & Wellness", "fitness-wellness", "Workout journals, exercise-mat bags, bottle holders", "People building an activity routine; avoid unsupported health claims."],
  ["Technology Accessories", "technology-accessories", "Cable organizers, laptop sleeves, device stands", "Device owners with a specific compatibility or workspace problem."],
  ["Pet Products", "pet-products", "Pet travel organizers, washable bedding covers, grooming storage", "Pet owners with a defined household or travel need; assess product safety."],
  ["Baby & Family", "baby-family", "Parent planners, family organizers, keepsake albums", "Parents and caregivers seeking organization or gifts. Research applicable safety requirements before selling child-use products."],
  ["Automotive", "automotive", "Vehicle storage pouches, cleaning-tool organizers, document holders", "Vehicle owners seeking organization. Confirm fit and avoid safety-critical items without appropriate expertise."],
  ["Outdoor & Travel", "outdoor-travel", "Packing cubes, travel journals, luggage organizers", "Travelers with a specific trip, packing or storage problem."],
  ["Digital Products", "digital-products", "Original templates, planners, design assets, educational downloads", "Customers with a clearly defined task. Sell only content you own or are licensed to distribute."],
] as const;
const ADS = [
  ["Meta Ads (Facebook + Instagram)", "meta-ads", "https://www.facebook.com/business/ads", "Plan consistent product messaging across Facebook and Instagram. Check the current business asset and account requirements in Meta's official tools."],
  ["TikTok Ads", "tiktok-ads", "https://ads.tiktok.com/business/creativecenter/", "Develop original product demonstrations and review TikTok's current creative specifications and commercial-use rights before production."],
  ["Google Ads", "google-ads", "https://support.google.com/google-ads/", "Choose the campaign approach that matches your goal. For search-led activity, distinguish customer intent from broad interest and inspect actual search terms where available."],
  ["Pinterest Ads", "pinterest-ads", "https://business.pinterest.com/advertise/", "Connect product images to a useful destination. Pinterest documents keyword and interest targeting, budget controls and several visual formats; check current options for your account."],
  ["Amazon Ads", "amazon-ads", "https://advertising.amazon.com/", "Start by checking which advertising products your account and catalog are eligible for. Review listing accuracy, inventory and the official learning resources."],
  ["eBay advertising", "ebay-advertising", "https://www.ebay.com/sellercenter/growth/ebay-advertising", "Read the selected advertising product's current charging model and attribution terms. Keep listings, stock and fulfillment promises accurate."],
  ["Etsy Ads", "etsy-ads", "https://help.etsy.com/", "Use Etsy's official help center to confirm campaign controls and eligible listings. Review your product photographs, titles and shop policies before buying traffic."],
  ["Other marketplace-native advertising", "marketplace-native-ads", "", "Use the official seller help center for your marketplace. Identify how the chosen promotion is charged, what counts as an attributed order and which controls are available."],
] as const;

function adGuide(name: string, source: string, focus: string) {
  return `## Before running ads
Choose one product or offer, confirm you may sell and advertise it, and check inventory, fulfillment, customer support and returns. Prepare an accurate destination with a clear price and checkout process. This is a planning guide, not a promise of approval or sales.

## Platform focus
${focus}

## Account setup
Use your own legitimate business and billing information. Review the provider's current eligibility requirements, complete any requested verification and enable available account security. Give collaborators only the access they need.

## Campaign setup
Write down one measurable objective. Choose the available campaign format and destination that support it. Check location, language, schedule and tracking before launch. Interface labels and eligible products differ by account and region; use the current official instructions.

## Audience targeting
Describe the customer need before choosing targeting controls. Select supported locations and appropriate audiences. Use customer lists only with the required permission, and follow platform rules for sensitive or restricted categories.

## Budget
Set a test spending limit and a stop/review rule you can afford. Understand whether charges relate to impressions, clicks or another event. Include product, fulfillment, payment, marketplace and return costs when evaluating results. There is no universal starting budget.

## Creative requirements
Check the current placement dimensions, formats, text limits and advertising policies. Use original or licensed images, audio and video. Show the actual product and avoid misleading claims. Prepare clearly different creative ideas to test.

## Tracking and conversion setup
Define the event you want to measure. Where supported, configure the official conversion or analytics integration and test it before spending. Follow applicable consent requirements. Check that purchase events are not duplicated and that currency, value and attribution windows are understood.

## Testing
Record a hypothesis, one main success metric and a review date. Change one meaningful factor at a time when practical. Record spend and outcomes, including unsuccessful tests. Small samples are uncertain; avoid drawing conclusions from a single sale.

## Optimization
Inspect the path from impression to click, landing page, cart and purchase. Correct tracking and destination problems before changing bids. Compare conversion quality and contribution after costs, not just traffic or likes.

## Scaling
Increase spend only after reviewing reliable results, stock, fulfillment capacity and cash-flow needs. Use controlled increases and watch whether acquisition costs and returns change. Previous results do not guarantee future results.

## Important metrics
Use [the advertising metrics guide](/guides/marketplace-advertising-metrics) for CPM, CTR, CPC, conversion rate, CPA, ROAS, add-to-cart rate and purchase rate. Keep date ranges and attribution definitions consistent.

## Common mistakes
- Launching before checking checkout and tracking.
- Treating reported revenue or ROAS as profit.
- Changing many variables at once.
- Using content without commercial rights.
- Ignoring returns, inventory or customer complaints.
- Continuing spend without a documented review decision.

## Official information
${source ? `[${name} official resource](${source})` : "Consult your marketplace's official seller support and advertising terms."}
Confirm current controls and policies with the provider. This independent checklist does not replace its instructions.`;
}

const METRICS = `## Choose a consistent measurement basis
Use the same reporting period, attribution window, currency and event definitions when comparing campaigns. Never divide by zero; report the rate as unavailable when its denominator is zero.

## CPM
Cost per thousand impressions: ad spend ÷ impressions × 1,000. An impression is an ad display, not necessarily a unique person.

## CTR
Click-through rate: clicks ÷ impressions × 100%. Check which click type the platform reports. A high CTR alone does not establish sales or profitability.

## CPC
Average cost per click: ad spend ÷ clicks. Compare like-for-like click definitions.

## Conversion Rate
Conversions ÷ eligible ad interactions × 100% in an ads report. A store may instead divide converting sessions by sessions. Label the denominator and the event; the two rates are not interchangeable.

## CPA
Cost per action or acquisition: ad spend ÷ attributed actions. State which action is counted. A lead and a purchase have different meanings.

## ROAS
Return on ad spend: attributed revenue ÷ ad spend. Revenue of 400 on spend of 100 gives 4× ROAS (400%). This is not profit: product costs, fulfillment, fees, refunds and other costs still matter.

## Add-to-cart rate
For a session-based store report: sessions with at least one add-to-cart event ÷ eligible sessions × 100%. Other tools may use product views or users; preserve and label their definition.

## Purchase rate
For a session-based store report: sessions with at least one purchase ÷ eligible sessions × 100%. This differs from purchase-event count divided by sessions if customers make more than one purchase.

## Worked example
An illustrative campaign spends 100, receives 10,000 impressions and 200 clicks, and records 10 attributed purchases worth 400. CPM is 10, CTR is 2%, CPC is 0.50, purchase CPA is 10 and ROAS is 4×. Click-to-purchase rate is 5% if those 10 purchases count as the chosen conversions for the 200 clicks. These are arithmetic examples, not benchmarks.

## Official references
- [Google Ads: CTR](https://support.google.com/google-ads/answer/2615875?hl=en)
- [Google Ads: average CPC](https://support.google.com/google-ads/answer/14074?hl=en)
- [Google Ads: conversion rate](https://support.google.com/google-ads/answer/2684489?hl=en)
`;

const RESEARCH = `## Define a specific customer problem
Write down who the product is for, what problem it addresses and why the customer might choose it. Treat this as a hypothesis to test.

## Collect evidence of demand
Interview potential customers, review comparable products and inspect search or sales signals where lawfully available. Record dates, locations, sample sizes and sources. Popular posts or search volume alone do not establish purchase intent.

## Compare competitors
Build a comparison of product features, prices, delivery, service and customer complaints. Identify a useful distinction rather than copying listings or protected designs.

## Calculate full costs
Request supplier quotes, samples and shipping estimates. Include packaging, duties where applicable, marketplace and payment fees, returns, storage, advertising and support. Use current official fee schedules for your market.

## Test before committing
Use customer interviews, prototypes or a small compliant pilot with clear terms. Define a spending limit and a stop rule. Avoid buying large quantities solely because a product is described as trending.

## Record the result
Update the niche research fields with evidence for demand, competition, startup cost, margin assumptions, repeat purchase, seasonality, shipping and advertising. Distinguish observed results from estimates. No niche guarantees profit.

## Official planning resource
[U.S. Small Business Administration: plan your business](https://www.sba.gov/counseling/plan-your-business/)
`;

export async function seedMarketplace(prisma: PrismaClient) {
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "marketplace" } });
  const firstRun = await prisma.guideCategory.count({ where: { sectionId: section.id, isDirectory: true } }) === 0;
  if (firstRun) {
    await prisma.guideCategory.updateMany({ where: { sectionId: section.id, isDirectory: false }, data: { isActive: false } });
  }
  if (!section.directorySettings) await prisma.section.update({ where: { id: section.id }, data: { directorySettings: MARKETPLACE_LANDING } });
  const platformCategories = new Map<string, string[]>();
  for (const [index, [name, slug, platforms]] of CATEGORIES.entries()) {
    const category = await prisma.guideCategory.upsert({ where: { slug: `marketplace-${slug}` }, update: {}, create: { name, slug: `marketplace-${slug}`, sectionId: section.id, isDirectory: true, directoryType: "PLATFORM", isActive: true, displayOrder: index + 1, shortDescription: `Explore ${name.toLowerCase()} and their seller guidance.` } });
    for (const name of platforms.split("|")) platformCategories.set(name, [...(platformCategories.get(name) || []), category.id]);
  }
  const existing = await prisma.platform.findMany({ include: { categories: { select: { sectionId: true } } } });
  const normalize = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
  let created = 0, linked = 0;
  for (const [index, [name, ids]] of [...platformCategories.entries()].entries()) {
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const old = existing.find((p) => normalize(p.name) === normalize(name) || p.slug === base || (name === "TikTok / TikTok Shop" && p.slug === "tiktok"));
    if (old) {
      if (!old.categories.some((c) => c.sectionId === section.id)) { await prisma.platform.update({ where: { id: old.id }, data: { categories: { connect: ids.map((id) => ({ id })) } } }); linked++; }
      continue;
    }
    await prisma.platform.create({ data: { name, slug: base, sectionId: section.id, kind: "MARKETPLACE", status: "DRAFT", displayOrder: index + 1, categories: { connect: ids.map((id) => ({ id })) } } });
    created++;
  }
  for (const [index, [name, slug, exampleProducts, targetCustomer]] of NICHES.entries()) {
    await prisma.guideCategory.upsert({ where: { slug: `niche-${slug}` }, update: {}, create: { name, slug: `niche-${slug}`, sectionId: section.id, isDirectory: true, directoryType: "NICHE", isActive: true, displayOrder: index + 1, shortDescription: "Product ideas and a research checklist to evaluate for your market.", description: "These examples are starting points for research. Validate customer needs, product safety, supplier quality and current selling rules before committing money.", details: {
      exampleProducts, targetCustomer, demand: "Not yet validated. Record dated evidence from your target market, customer interviews and comparable products.", competition: "Compare relevant sellers, prices, delivery promises and customer complaints. Record the market and date.", startupCost: "Not estimated. Get current quotes for samples, stock, packaging, fees, fulfillment and a small test budget.", marginPotential: "Not estimated. Model selling price less product, fulfillment, fees, advertising and expected return costs. Test the assumptions.", repeatPurchase: "A hypothesis to validate through customer interviews and observed purchase behavior.", seasonality: "Review demand across the calendar and relevant local events; do not infer annual demand from one short period.", shippingConsiderations: "Assess weight, dimensions, damage risk, packaging, returns and destination restrictions. Digital products need reliable delivery and clear license terms instead.", advertisingConsiderations: "Choose a measurable customer problem, original creative and an affordable test limit. Check the channel's current product and claim policies.", evidence: "No commercial performance study has been added yet. Record sources, dates and the limits of your evidence.",
    } } });
  }
  const adIds: string[] = [];
  for (const [index, [name, slug, source, focus]] of ADS.entries()) {
    const category = await prisma.guideCategory.upsert({ where: { slug }, update: {}, create: { name, slug, sectionId: section.id, isDirectory: true, directoryType: "ADVERTISING", isActive: true, displayOrder: index + 1, shortDescription: "Prepare your account, campaign, creative and measurement plan.", description: `${focus}\n\n${source ? `[Official resource](${source})` : "Use your marketplace's official advertising help center."}` } });
    adIds.push(category.id);
    const content = adGuide(name, source, focus);
    await prisma.guide.upsert({ where: { slug: `marketplace-${slug}-getting-started` }, update: {}, create: { title: `${name}: planning your first campaign`, slug: `marketplace-${slug}-getting-started`, sectionId: section.id, categoryId: category.id, content, shortDescription: "A practical checklist covering setup, targeting, budget, tracking, testing and common mistakes.", authorName: "DocMarket Editorial", status: "PUBLISHED", publishedAt: new Date(), readingMinutes: 6, seoTitle: `${name}: campaign preparation`, seoDescription: "Prepare an advertising campaign with a clear goal, tested tracking, responsible budget and review plan." } });
  }
  await prisma.guide.upsert({ where: { slug: "marketplace-advertising-metrics" }, update: {}, create: { title: "Advertising metrics explained: CPM, CTR, CPC, CPA and ROAS", slug: "marketplace-advertising-metrics", sectionId: section.id, content: METRICS, shortDescription: "Understand eight common advertising and store metrics, their formulas and their limitations.", authorName: "DocMarket Editorial", status: "PUBLISHED", publishedAt: new Date(), readingMinutes: 5, featured: true, categories: { connect: adIds.map((id) => ({ id })) } } });
  const research = await prisma.guideCategory.upsert({ where: { slug: "marketplace-product-research" }, update: {}, create: { name: "Validate a product idea", slug: "marketplace-product-research", sectionId: section.id, isDirectory: true, directoryType: "RESEARCH", isActive: true, displayOrder: 1, shortDescription: "Research customers, competition, costs and a manageable pilot before investing.", description: "Use evidence to evaluate a product idea. Record assumptions, dates and sources, and update them as you learn." } });
  // Reuse the legacy product-research category and its guide links. Once
  // converted, seed reruns respect the editor's visibility and other changes.
  if (!research.isDirectory) await prisma.guideCategory.update({ where: { id: research.id }, data: { isDirectory: true, directoryType: "RESEARCH", isActive: true } });
  await prisma.guide.upsert({ where: { slug: "marketplace-product-research-checklist" }, update: {}, create: { title: "Product research: validate demand and costs before investing", slug: "marketplace-product-research-checklist", sectionId: section.id, categoryId: research.id, content: RESEARCH, shortDescription: "A research process for evaluating an idea without assuming demand or profit.", authorName: "DocMarket Editorial", status: "PUBLISHED", publishedAt: new Date(), readingMinutes: 4 } });
  console.log(`Marketplace: ${CATEGORIES.length} categories, ${platformCategories.size} unique platform names (${created} new drafts, ${linked} existing profiles linked), ${NICHES.length} niches, ${ADS.length} advertising resources, 10 starter guides. Existing editorial content retained.`);
}
