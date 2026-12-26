import { test, expect } from "@playwright/test";

// Search essentials for YvoExams: exam sitemap, structured data, visible sample
// questions on practice pages, and the online proctored exams guide.

const jsonLdTypes = async (page: import("@playwright/test").Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t)["@type"]);

test("exam sitemap lists guides, practice pages and the proctored exams guide without the database", async ({ request }) => {
  const res = await request.get("/exams/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toContain("/exams/nclex-rn</loc>");
  expect(xml).toContain("/exams/nclex-rn/practice</loc>");
  expect(xml).toContain("/exams/online-proctored-exams</loc>");
  expect((xml.match(/<url>/g) ?? []).length).toBeGreaterThan(140);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("/exams/sitemap.xml");
});

test("guide page: student-focused title, article and FAQ data, free practice FAQ", async ({ page }) => {
  await page.goto("/exams/nclex-rn");
  await expect(page).toHaveTitle(/NCLEX-RN Exam Guide: Passing Score, Format & Free Practice Questions/);
  const types = await jsonLdTypes(page);
  expect(types).toEqual(expect.arrayContaining(["BreadcrumbList", "FAQPage", "Article"]));
  await expect(page.locator(".faq-list summary", { hasText: "Where can I practise NCLEX-RN questions for free?" })).toHaveCount(1);
});

test("practice page: sample questions with answers in the HTML, quiz data and guide link", async ({ page }) => {
  await page.goto("/exams/gre/practice");
  await expect(page).toHaveTitle(/Free GRE Practice Questions & Answers with Explanations/);
  await expect(page.locator(".sample-q")).toHaveCount(3);
  await page.locator(".sample-q summary").first().click();
  await expect(page.locator(".sample-q").first()).toContainText("Answer:");
  expect(await jsonLdTypes(page)).toContain("Quiz");
  await expect(page.getByRole("link", { name: "Read the full GRE exam guide" })).toHaveAttribute("href", "/exams/gre");
});

test("online proctored exams guide renders, links to exam guides and is indexable", async ({ page }) => {
  await page.goto("/exams/online-proctored-exams");
  await expect(page.locator("h1")).toContainText("Online proctored exams");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator(".hub-links a", { hasText: "GRE" })).toHaveAttribute("href", "/exams/gre");
  expect(await jsonLdTypes(page)).toEqual(expect.arrayContaining(["FAQPage", "Article"]));
  await expect(page.locator(".footer-links a", { hasText: "Online proctored exams" })).toHaveCount(1);
});

test("homepage keeps its desktop layout on phones; guides stay responsive", async ({ page }) => {
  await page.goto("/exams");
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", "width=1200");
  await page.goto("/exams/cfa");
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /width=device-width/);
});

test("homepage tutor cards show each specialist's photo and name", async ({ page }) => {
  await page.goto("/exams");
  const cards = page.locator("#tutoring .expert");
  await expect(cards).toHaveCount(3);
  for (const name of ["Dr. Olivia Bennett", "Prof. James Anderson", "Dr. David Okafor"]) {
    await expect(page.locator("#tutoring .expert-name h3", { hasText: name })).toHaveCount(1);
  }
  const img = cards.first().locator(".expert-photo img");
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute("alt", /Dr\. Olivia Bennett/);
  await expect(page.locator("#tutoring")).not.toContainText("Name to be confirmed");
  await expect(page.locator("#tutoring")).not.toContainText(/Qualifications|To be added/);
  await expect(cards.first()).toContainText("6 years");
  await expect(cards.nth(1)).toContainText("4 years");
  await expect(cards.nth(2)).toContainText("5 years");
});

test("homepage shows the 10 student reviews with ratings, no placeholders", async ({ page }) => {
  await page.goto("/exams");
  const section = page.locator("#testimonials");
  const cards = section.locator(".marquee-track > .t-card");
  await expect(cards).toHaveCount(10);
  await expect(cards.first()).toContainText("Sarah M.");
  await expect(cards.first().locator(".stars")).toHaveAttribute("aria-label", "Rated 4 out of 5");
  await expect(section.locator(".marquee-track > .t-card", { hasText: "Kevin D." })).toContainText("Mechanical Engineering");
  await expect(section).not.toContainText(/placeholder|pending permission/i);
});

test("header links to DocMarket's remote work hub", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto("/exams/cfa");
  const link = page.locator(".topbar .dm-link");
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/remote-work");
  await expect(link).toContainText("Explore Remote Work with Confidence");
  await expect(link).toContainText("Remote Works");
});

test("exam guide shows its field photo and shares a photo card", async ({ page }) => {
  await page.goto("/exams/cfa");
  const hero = page.locator(".exam-photo img");
  await expect(hero).toBeVisible();
  expect(await hero.getAttribute("alt")).toMatch(/finance professional/i);
  expect(await hero.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toContain("/yvoexams/og/exams/cfa.jpg");
  const img = await page.request.get(new URL(og!).pathname);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toContain("image/jpeg");
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
});

test("category page lists every exam in the field with guide and practice links", async ({ page }) => {
  await page.goto("/exams/category/information-technology");
  await expect(page.locator("h1")).toContainText("Information Technology");
  await expect(page.locator(".cat-exam")).toHaveCount(9);
  await expect(page.locator(".cat-art")).toBeVisible();
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toContain("/yvoexams/og/information-technology.png");
  const img = await page.request.get(new URL(og!).pathname);
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toContain("image/png");
  await expect(page.locator(".cat-exam h3 a", { hasText: "CISA" })).toHaveAttribute("href", "/exams/cisa");
  await expect(page.locator(".programme-price")).toHaveText("$400");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const res = await page.request.get("/exams/category/not-a-field");
  expect(res.status()).toBe(404);
});

test("guide breadcrumb links to its category; homepage links every category", async ({ page }) => {
  await page.goto("/exams/cpc");
  await expect(page.locator(".crumbs a", { hasText: "Healthcare & Nursing" })).toHaveAttribute("href", "/exams/category/healthcare-nursing");
  await page.goto("/exams");
  await expect(page.locator(".browse-fields a")).toHaveCount(9);
});

test("study plans and retake pages render with real retake rules", async ({ page }) => {
  await page.goto("/exams/how-to-study-for-an-exam");
  await expect(page.locator("#one-day")).toContainText("If you have one day");
  await page.goto("/exams/failed-exam-retake-plan");
  await expect(page.locator(".retake-row", { hasText: "Series 7" })).toContainText("19 January 2027");
  const xml = await (await page.request.get("/exams/sitemap.xml")).text();
  expect(xml).toContain("/exams/category/healthcare-nursing</loc>");
  expect(xml).toContain("/exams/failed-exam-retake-plan</loc>");
});

test("YD logo in the header and as the site icon", async ({ page, request }) => {
  await page.goto("/exams");
  await expect(page.locator(".topbar .brand img.brandmark-logo")).toBeVisible();
  await expect(page.locator(".topbar .brandmark", { hasText: "P" })).toHaveCount(0);
  await expect(page.locator('head link[rel="icon"][href*="icon.png"]')).toHaveCount(1);
  await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveCount(1);
  for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png", "/brand/yd-logo.png"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
