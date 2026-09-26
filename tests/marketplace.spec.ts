import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { getStorage } from "../src/lib/storage";

const run = randomBytes(5).toString("hex");
const prefix = `test-marketplace-${run}`;
const email = `${prefix}@example.invalid`;
const password = randomBytes(24).toString("base64url");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=", "base64");
let adminId: string;

test.beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Use an isolated local database for this test.");
  adminId = (await prisma.admin.create({ data: { name: "Marketplace CMS test", email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } })).id;
});
test.afterAll(async () => {
  if (adminId) {
    await prisma.guide.deleteMany({ where: { createdByAdminId: adminId } });
    await prisma.platform.deleteMany({ where: { slug: { startsWith: prefix } } });
    await prisma.guideCategory.deleteMany({ where: { slug: { startsWith: prefix } } });
    const files = await prisma.mediaAsset.findMany({ where: { uploadedByAdminId: adminId } });
    for (const file of files) await getStorage().delete(file.key);
    await prisma.mediaAsset.deleteMany({ where: { uploadedByAdminId: adminId } });
    await prisma.auditLog.deleteMany({ where: { adminId } });
    await prisma.admin.delete({ where: { id: adminId } });
  }
  await prisma.$disconnect(); await pool.end();
});
async function save(page: Page, button: string) {
  await Promise.all([page.waitForResponse((r) => r.request().method() === "POST" && r.url() === page.url()), page.getByRole("button", { name: button, exact: true }).click()]);
}
async function remove(page: Page) {
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
}

test("admin creates marketplace, niche and advertising guide with immediate public pages", async ({ page, browser }, info) => {
  const publicContext = await browser.newContext();
  const viewer = await publicContext.newPage();
  const section = await prisma.section.findUniqueOrThrow({ where: { slug: "marketplace" } });
  const global = await prisma.guideCategory.findUniqueOrThrow({ where: { slug: "marketplace-global-marketplaces" } });
  await page.goto("/admin/login");
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/platforms/new?section=marketplace");
  await expect(page.getByLabel(/^Section/)).toHaveValue(section.id);
  await expect(page.getByLabel("Kind", { exact: true })).toHaveValue("MARKETPLACE");
  await page.getByLabel(/^Name/).fill("TEST MARKETPLACE");
  await page.getByLabel("Slug", { exact: true }).fill(prefix);
  await page.getByRole("checkbox", { name: global.name, exact: true }).check();
  await page.getByLabel("Tagline", { exact: true }).fill("A temporary marketplace profile for acceptance testing.");
  await page.getByLabel("Overview", { exact: true }).fill("An isolated CMS test; this is not a real seller opportunity.");
  await page.getByLabel("Official URL", { exact: true }).fill("https://example.com");
  await page.getByLabel("Seller registration URL", { exact: true }).fill("https://example.com/sellers");
  await page.getByLabel("Countries / regions", { exact: true }).fill("Kenya");
  await page.getByLabel("Payment methods", { exact: true }).fill("Test bank transfer");
  for (const label of ["What you need to get started", "Seller requirements", "Products allowed / types", "Seller setup process", "How to create listings", "Fees", "Shipping", "Returns", "Advertising options", "Verification requirements"]) {
    await page.getByLabel(label, { exact: true }).fill(`${label}: test instructions entered by an administrator.`);
  }
  await page.getByLabel("Meta title", { exact: true }).fill("Marketplace CMS SEO test");
  await page.locator('input[name="logoUrl"]').locator("..").locator('input[type="file"]').setInputFiles({ name: "marketplace.png", mimeType: "image/png", buffer: png });
  await expect(page.locator('input[name="logoUrl"]')).not.toHaveValue("");
  await page.getByRole("button", { name: "Create draft", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/platforms\/[a-f0-9-]+$/);
  const platformEditor = page.url();
  const platform = await prisma.platform.findUniqueOrThrow({ where: { slug: prefix } });
  await viewer.goto(`/marketplace/${prefix}`);
  await expect(viewer.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toBeVisible();
  await viewer.goto(`/marketplace/${prefix}`);
  await expect(viewer).toHaveTitle(/Marketplace CMS SEO test/);
  await expect(viewer.getByRole("link", { name: "Seller registration", exact: true })).toHaveAttribute("href", "https://example.com/sellers");
  await expect(viewer.getByText("Fees: test instructions entered by an administrator.", { exact: true })).toBeVisible();
  await viewer.goto(`/marketplace?q=TEST+MARKETPLACE&country=Kenya&category=${global.slug}`);
  await expect(viewer.getByRole("heading", { name: "TEST MARKETPLACE", exact: true })).toBeVisible();
  for (const width of [390, 768, 1280, 1440]) {
    await viewer.setViewportSize({ width, height: 900 });
    expect(await viewer.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  }
  await page.goto(platformEditor);
  await page.getByLabel(/^Name/).fill("TEST MARKETPLACE RENAMED");
  await page.getByLabel("Fees", { exact: true }).fill("Updated fee guidance from the CMS.");
  await page.getByRole("checkbox", { name: "Feature on the section landing page", exact: true }).check();
  await page.getByLabel("Display order", { exact: true }).fill("0");
  await save(page, "Save changes");
  await viewer.goto(`/marketplace/${prefix}`);
  await expect(viewer.getByRole("heading", { name: "TEST MARKETPLACE RENAMED", exact: true })).toBeVisible();
  await expect(viewer.getByText("Updated fee guidance from the CMS.", { exact: true })).toBeVisible();
  for (const width of [390, 768, 1280]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy(); }

  await page.goto("/admin/marketplace/categories/new?type=NICHE");
  await page.getByLabel("Name", { exact: true }).fill("TEST PRODUCT NICHE");
  await page.getByLabel("URL name", { exact: true }).fill(`${prefix}-niche`);
  await page.getByLabel("Example products", { exact: true }).fill("Original test planners and organizers.");
  await page.getByLabel("Demand", { exact: true }).fill("Unverified research hypothesis for this temporary test.");
  await page.getByLabel("Margin potential", { exact: true }).fill("No margin estimate or guarantee.");
  await page.getByLabel("SEO title", { exact: true }).fill("Product niche CMS SEO");
  await page.getByLabel("Display order", { exact: true }).fill("0");
  await page.getByRole("checkbox", { name: "Featured", exact: true }).check();
  await save(page, "Save category");
  await expect(page).toHaveURL(/\/admin\/marketplace\/categories\/[a-f0-9-]+$/);
  const nicheEditor = page.url();
  await viewer.goto(`/marketplace/niches/${prefix}-niche`);
  await expect(viewer.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await page.getByRole("checkbox", { name: "Published", exact: true }).check();
  await save(page, "Save category");
  await viewer.goto(`/marketplace/niches/${prefix}-niche`);
  await expect(viewer).toHaveTitle(/Product niche CMS SEO/);
  await expect(viewer.getByText("Original test planners and organizers.", { exact: true })).toBeVisible();
  await viewer.setViewportSize({ width: 390, height: 844 });
  expect(await viewer.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await viewer.screenshot({ path: info.outputPath("niche-mobile.png"), fullPage: true });
  await viewer.goto("/marketplace");
  await expect(viewer.getByRole("link", { name: /TEST PRODUCT NICHE/ })).toBeVisible();
  await expect(viewer.locator('a[href="/marketplace/research/marketplace-product-research"]')).toBeVisible();

  await page.goto("/admin/marketplace/categories/new?type=ADVERTISING");
  await page.getByLabel("Name", { exact: true }).fill("TEST ADVERTISING RESOURCE");
  await page.getByLabel("URL name", { exact: true }).fill(`${prefix}-ads`);
  await page.getByLabel("Full description", { exact: true }).fill("Original educational resource for the CMS acceptance test.");
  await page.getByLabel("Display order", { exact: true }).fill("0");
  await page.getByRole("checkbox", { name: "Published", exact: true }).check();
  await save(page, "Save category");
  await expect(page).toHaveURL(/\/admin\/marketplace\/categories\/[a-f0-9-]+$/);
  const adsEditor = page.url();
  const ads = await prisma.guideCategory.findUniqueOrThrow({ where: { slug: `${prefix}-ads` } });
  await page.goto("/admin/guides/new");
  await page.getByLabel(/^Title/).fill(`TEST ADVERTISING GUIDE ${run}`);
  await page.getByLabel("Slug", { exact: true }).fill(`${prefix}-guide`);
  await page.getByLabel(/^Section/).selectOption(section.id);
  await page.getByLabel("Category", { exact: true }).selectOption(ads.id);
  await page.getByLabel("Platform", { exact: true }).selectOption(platform.id);
  await page.getByLabel("Body", { exact: true }).fill("## Campaign preparation\n\nDefine a goal, plan a test budget and verify your tracking before spending. This is a temporary guide created through the admin editor.");
  await page.getByLabel("Meta title", { exact: true }).fill("Advertising guide CMS SEO");
  await page.getByLabel("Display order", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Create draft", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/guides\/[a-f0-9-]+$/);
  const guideEditor = page.url();
  expect((await prisma.guide.findUniqueOrThrow({ where: { slug: `${prefix}-guide` } })).displayOrder).toBe(3);
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unpublish", exact: true })).toBeVisible();
  await viewer.goto(`/marketplace/advertising/${prefix}-ads`);
  await expect(viewer.getByRole("heading", { name: `TEST ADVERTISING GUIDE ${run}`, exact: true })).toBeVisible();
  await viewer.goto(`/marketplace/${prefix}`);
  await expect(viewer.getByRole("heading", { name: `TEST ADVERTISING GUIDE ${run}`, exact: true })).toBeVisible();
  await viewer.goto(`/guides/${prefix}-guide`);
  await expect(viewer).toHaveTitle(/Advertising guide CMS SEO/);
  await viewer.goto("/marketplace");
  await expect(viewer.getByRole("heading", { name: `TEST ADVERTISING GUIDE ${run}`, exact: true })).toBeVisible();
  await viewer.setViewportSize({ width: 1440, height: 900 });
  await viewer.screenshot({ path: info.outputPath("marketplace-desktop.png"), fullPage: true });
  await viewer.setViewportSize({ width: 390, height: 844 });
  await viewer.screenshot({ path: info.outputPath("marketplace-mobile.png"), fullPage: true });

  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await viewer.goto(`/marketplace/advertising/${prefix}-ads`);
  await expect(viewer.getByRole("heading", { name: `TEST ADVERTISING GUIDE ${run}`, exact: true })).toHaveCount(0);
  await viewer.goto(`/guides/${prefix}-guide`);
  await expect(viewer.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await page.goto(nicheEditor);
  await page.getByRole("checkbox", { name: "Published", exact: true }).uncheck();
  await save(page, "Save category");
  await viewer.goto(`/marketplace/niches/${prefix}-niche`);
  await expect(viewer.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  await page.goto(platformEditor);
  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(page.getByRole("button", { name: "Publish", exact: true })).toBeVisible();
  await viewer.goto(`/marketplace/${prefix}`);
  await expect(viewer.getByRole("heading", { name: "404", exact: true })).toBeVisible();
  const sitemap = await (await publicContext.request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain(`/marketplace/${prefix}<`);
  expect(sitemap).not.toContain(`/marketplace/niches/${prefix}-niche`);
  await page.goto(guideEditor); await remove(page); await expect(page).toHaveURL(/\/admin\/guides$/);
  await page.goto(platformEditor); await remove(page); await expect(page).toHaveURL(/\/admin\/platforms$/);
  for (const url of [nicheEditor, adsEditor]) {
    await page.goto(url);
    await page.getByLabel("Actions", { exact: true }).click();
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Delete empty item", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/marketplace\/categories\?type=/);
  }
  expect(await prisma.guideCategory.count({ where: { slug: { startsWith: prefix } } })).toBe(0);
  await publicContext.close();
});
