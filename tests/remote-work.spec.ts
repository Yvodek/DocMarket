import "dotenv/config";
import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { getStorage } from "../src/lib/storage";

const run = randomBytes(5).toString("hex");
const email = `cms-test-${run}@example.invalid`;
const password = randomBytes(24).toString("base64url");
const slug = `test-remote-platform-${run}`;
const categorySlug = `test-remote-category-${run}`;
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
let adminId: string;
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=", "base64");

test.beforeAll(async () => {
  if (!process.env.DATABASE_URL?.match(/(?:localhost|127\.0\.0\.1)/)) throw new Error("These fixture tests require a local database.");
  const admin = await prisma.admin.create({ data: { email, name: "CMS acceptance test", passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } });
  adminId = admin.id;
});

test.afterAll(async () => {
  // Clean only records owned by this isolated test run.
  if (!adminId) { await prisma.$disconnect(); await pool.end(); return; }
  await prisma.guide.deleteMany({ where: { createdByAdminId: adminId } });
  await prisma.platform.deleteMany({ where: { slug: { startsWith: slug } } });
  await prisma.guideCategory.deleteMany({ where: { slug: categorySlug } });
  const media = await prisma.mediaAsset.findMany({ where: { uploadedByAdminId: adminId } });
  for (const item of media) await getStorage().delete(item.key);
  await prisma.mediaAsset.deleteMany({ where: { uploadedByAdminId: adminId } });
  await prisma.auditLog.deleteMany({ where: { adminId } });
  await prisma.admin.delete({ where: { id: adminId } });
  await prisma.$disconnect(); await pool.end();
});

test("real admin-to-public CMS workflow and responsive pages", async ({ page, browser }, info) => {
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "remote-work" } });
  const ai = await prisma.guideCategory.findUniqueOrThrow({ where: { slug: "ai-training-data-annotation" } });
  const publicContext = await browser.newContext();
  const publicPage = await publicContext.newPage();
  await page.goto("/admin/login");
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.goto("/admin/platforms/new");
  await page.getByLabel(/^Name/).fill("TEST REMOTE PLATFORM");
  await page.getByLabel("Slug", { exact: true }).fill(slug);
  await page.getByLabel(/^Section/).selectOption(section.id);
  await page.getByLabel("Tagline", { exact: true }).fill("A temporary platform used to verify the full CMS workflow.");
  await page.getByLabel("Overview", { exact: true }).fill("This is a temporary acceptance-test profile created through the admin editor.");
  await page.getByLabel("Requirements", { exact: true }).fill("A computer and an internet connection for this test.");
  await page.getByLabel("Official URL", { exact: true }).fill("https://example.com");
  await page.getByLabel("Application URL", { exact: true }).fill("https://example.com/apply");
  await page.getByLabel("Countries / regions", { exact: true }).fill("Kenya, United States");
  await page.getByLabel("Payment methods", { exact: true }).fill("Test bank transfer");
  await page.getByLabel("Work type", { exact: true }).fill("CMS testing");
  await page.getByLabel("How to apply / application steps", { exact: true }).fill("1. Visit the official application page.\n2. Submit your own accurate information.");
  await page.getByLabel("Assessment information and preparation", { exact: true }).fill("Practise the relevant skills using original exercises.");
  await page.getByLabel("Withdrawal information", { exact: true }).fill("Confirm the applicable withdrawal process with the provider.");
  await page.getByRole("checkbox", { name: ai.name, exact: true }).check();
  await page.getByLabel("Meta title", { exact: true }).fill("CMS platform acceptance SEO");
  await page.getByLabel("Meta description", { exact: true }).fill("A temporary profile for testing CMS publishing and SEO metadata.");
  await page.getByRole("button", { name: "Add a question", exact: true }).click();
  await page.getByLabel("Question 1", { exact: true }).fill("Is this a real work opportunity?");
  await page.getByLabel("Answer", { exact: true }).fill("No. This profile exists only for a temporary CMS test.");
  await page.locator('input[name="logoUrl"]').locator("..").locator('input[type="file"]').setInputFiles({ name: `cms-logo-${run}.png`, mimeType: "image/png", buffer: png });
  await expect(page.locator('input[name="logoUrl"]')).not.toHaveValue("");
  await page.getByRole("button", { name: "Create draft", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/platforms\/[a-f0-9-]+$/);
  const editUrl = page.url();
  const platform = await prisma.platform.findUniqueOrThrow({ where: { slug } });
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  expect(await (await publicContext.request.get("/sitemap.xml")).text()).not.toContain(slug);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toBeVisible();
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: "TEST REMOTE PLATFORM", exact: true })).toBeVisible();
  await expect(publicPage).toHaveTitle(/CMS platform acceptance SEO/);
  await expect(publicPage.locator('meta[name="description"]')).toHaveAttribute("content", "A temporary profile for testing CMS publishing and SEO metadata.");
  await expect(publicPage.getByRole("link", { name: "Apply on official site" })).toHaveAttribute("href", "https://example.com/apply");
  await expect(publicPage.getByRole("img", { name: "TEST REMOTE PLATFORM logo" })).toBeVisible();
  await publicPage.getByText("Is this a real work opportunity?", { exact: true }).click();
  await expect(publicPage.getByText("No. This profile exists only for a temporary CMS test.", { exact: true })).toBeVisible();

  await publicPage.goto(`/remote-work?q=TEST+REMOTE+PLATFORM&country=Kenya&payment=Test+bank+transfer&category=${ai.slug}`);
  await expect(publicPage.getByRole("heading", { name: "TEST REMOTE PLATFORM", exact: true })).toBeVisible();
  await publicPage.goto(`/remote-work?q=TEST+REMOTE+PLATFORM&country=Not-a-country`);
  await expect(publicPage.getByRole("heading", { name: "No platforms match yet" })).toBeVisible();

  await page.goto("/admin/guides/new");
  await page.getByLabel(/^Title/).fill(`CMS application guide ${run}`);
  await page.getByLabel(/^Section/).selectOption(section.id);
  await page.getByText("Additional platforms & categories", { exact: true }).click();
  await page.getByRole("checkbox", { name: "TEST REMOTE PLATFORM", exact: true }).check();
  await page.getByRole("checkbox", { name: ai.name, exact: true }).check();
  await page.getByRole("checkbox", { name: "Freelancing", exact: true }).check();
  await page.getByLabel("Body", { exact: true }).fill("## How to apply\n\nUse the official application page and submit accurate information. This is a temporary test guide.");
  const inlineImage = page.getByText("Insert an image into body", { exact: true });
  await inlineImage.click();
  await page.locator('input[name="contentInlineImage"]').locator("..").locator('input[type="file"]').setInputFiles({ name: "guide-image.png", mimeType: "image/png", buffer: png });
  await expect(page.locator('input[name="contentInlineImage"]')).not.toHaveValue("");
  await page.getByLabel("Image description", { exact: true }).fill("CMS guide illustration");
  await page.getByRole("button", { name: "Insert image at end", exact: true }).click();
  await page.getByRole("button", { name: "Create draft", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/guides\/[a-f0-9-]+$/);
  const guideUrl = page.url();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toBeVisible();
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: `CMS application guide ${run}`, exact: true })).toBeVisible();

  const guide = await prisma.guide.findFirstOrThrow({ where: { createdByAdminId: adminId }, include: { categories: true, platforms: true } });
  expect(guide.categories).toHaveLength(2);
  expect(guide.platforms.map((item) => item.id)).toContain(platform.id);
  await publicPage.goto('/guides/' + guide.slug);
  await expect(publicPage.getByRole("img", { name: "CMS guide illustration" })).toBeVisible();
  await page.goto('/admin/platforms?q=' + slug);
  // Search names rather than slugs in the list.
  await page.getByLabel("Search platforms").fill("TEST REMOTE PLATFORM");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const sourceRow = page.getByRole("row").filter({ has: page.getByRole("link", { name: "TEST REMOTE PLATFORM", exact: true }) });
  await sourceRow.getByLabel("Actions", { exact: true }).click();
  await sourceRow.getByRole("button", { name: "Duplicate as draft", exact: true }).click();
  await expect(page.getByText("Draft copy created: TEST REMOTE PLATFORM (copy)").first()).toBeVisible();
  const copy = await prisma.platform.findUniqueOrThrow({ where: { slug: slug + '-copy' }, include: { categories: true, relatedGuides: true } });
  expect(copy.status).toBe("DRAFT");
  expect(copy.categories.map((item) => item.id)).toContain(ai.id);
  expect(copy.relatedGuides.map((item) => item.id)).toContain(guide.id);
  await publicPage.goto('/remote-work/' + copy.slug);
  await expect(publicPage.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await page.goto(editUrl);
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
  await page.getByLabel(/^Name/).fill("TEST REMOTE PLATFORM RENAMED");
  await page.getByRole("checkbox", { name: "Feature on the section landing page", exact: true }).check();
  await page.getByLabel("Display order", { exact: true }).fill("0");
  await Promise.all([page.waitForResponse((response) => response.request().method() === "POST" && response.url() === page.url()), page.getByRole("button", { name: "Save changes", exact: true }).click()]);
  await expect(page.getByText("Platform saved.").first()).toBeVisible();
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: "TEST REMOTE PLATFORM RENAMED", exact: true })).toBeVisible();
  for (const width of [390, 768, 1280, 1440]) {
    await publicPage.setViewportSize({ width, height: 900 });
    expect(await publicPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
  await publicPage.screenshot({ path: info.outputPath("platform-desktop.png"), fullPage: true });
  await publicPage.setViewportSize({ width: 390, height: 844 });
  await publicPage.screenshot({ path: info.outputPath("platform-mobile.png"), fullPage: true });
  await publicPage.goto("/remote-work");
  for (const width of [390, 768, 1280, 1440]) {
    await publicPage.setViewportSize({ width, height: 900 });
    expect(await publicPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
  await publicPage.screenshot({ path: info.outputPath("directory-desktop.png"), fullPage: true });
  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: "404", exact: true })).toBeVisible();

  await page.goto("/admin/remote-work/categories/new");
  await page.getByLabel(/^Name/).fill(`TEST CATEGORY ${run}`);
  await page.getByLabel("URL name", { exact: true }).fill(categorySlug);
  await page.getByLabel("SEO title", { exact: true }).fill("CMS category SEO");
  await page.getByLabel("Display order", { exact: true }).fill("0");
  await page.getByRole("checkbox", { name: "Published", exact: true }).check();
  await Promise.all([page.waitForResponse((response) => response.request().method() === "POST" && response.url() === page.url()), page.getByRole("button", { name: "Save category", exact: true }).click()]);
  await expect(page).toHaveURL(/\/admin\/remote-work\/categories\/[a-f0-9-]+$/);
  const categoryUrl = page.url();
  await page.goto(editUrl);
  await page.getByRole("checkbox", { name: ai.name, exact: true }).uncheck();
  await page.getByRole("checkbox", { name: `TEST CATEGORY ${run}`, exact: true }).check();
  await Promise.all([page.waitForResponse((response) => response.request().method() === "POST" && response.url() === page.url()), page.getByRole("button", { name: "Save changes", exact: true }).click()]);
  await expect(page.getByText("Platform saved.").first()).toBeVisible();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toBeVisible();
  await publicPage.goto(`/remote-work/categories/${categorySlug}`);
  await expect(publicPage).toHaveTitle(/CMS category SEO/);
  await expect(publicPage.getByRole("heading", { name: "TEST REMOTE PLATFORM RENAMED", exact: true })).toBeVisible();
  await page.goto(categoryUrl);
  await page.getByLabel(/^Name/).fill(`RENAMED CATEGORY ${run}`);
  await Promise.all([page.waitForResponse((response) => response.request().method() === "POST" && response.url() === page.url()), page.getByRole("button", { name: "Save category", exact: true }).click()]);
  await expect(page.getByText("Category saved. Public pages update on their next load.")).toBeVisible();
  await publicPage.goto(`/remote-work/categories/${categorySlug}`);
  await expect(publicPage.getByRole("heading", { name: `RENAMED CATEGORY ${run}`, exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: "Published", exact: true }).uncheck();
  await Promise.all([page.waitForResponse((response) => response.request().method() === "POST" && response.url() === page.url()), page.getByRole("button", { name: "Save category", exact: true }).click()]);
  await expect(page.getByText("Category saved. Public pages update on their next load.")).toBeVisible();
  await publicPage.goto(`/remote-work/${slug}`);
  await expect(publicPage.getByRole("heading", { name: "404", exact: true })).toBeVisible();

  // Editors may edit, but the server must reject their publishing attempt.
  await page.goto(editUrl);
  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await prisma.admin.update({ where: { id: adminId }, data: { role: "EDITOR" } });
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByText("You don't have permission to do that.").first()).toBeVisible();
  expect((await prisma.platform.findUniqueOrThrow({ where: { slug } })).status).toBe("UNPUBLISHED");
  await prisma.admin.update({ where: { id: adminId }, data: { role: "SUPER_ADMIN" } });
  await page.goto(guideUrl);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/guides$/);
  await page.goto(editUrl);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/platforms$/);
  expect(await prisma.platform.findUnique({ where: { slug } })).toBeNull();
  await page.goto(categoryUrl);
  await page.getByLabel("Actions", { exact: true }).click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete empty category", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/remote-work\/categories$/);
  expect(await prisma.guideCategory.findUnique({ where: { slug: categorySlug } })).toBeNull();
  const anonymous = await publicContext.request.post("/api/admin/media", { multipart: { file: { name: "bad.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg></svg>") } } });
  expect(anonymous.status()).toBe(401);
  await publicContext.close();
});
