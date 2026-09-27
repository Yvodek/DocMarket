import "dotenv/config";
import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { LocalStorageDriver } from "../src/lib/storage/local";
import { PDFDocument } from "pdf-lib";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter: new PrismaPg(pool) });
const prefix = "test-sales-" + randomBytes(5).toString("hex");
const email = prefix + "@example.invalid", password = randomBytes(24).toString("hex");
let adminId: string, guideId: string;
test.beforeAll(async () => {
  if (!["localhost", "127.0.0.1"].includes(new URL(process.env.DATABASE_URL!).hostname)) throw Error("Local database required");
  if (process.env.STORAGE_DRIVER === "s3") throw Error("Local storage required");
  adminId = (await db.admin.create({ data: { name: prefix, email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } })).id;
  const section = await db.section.findUniqueOrThrow({ where: { slug: "remote-work" } });
  guideId = (await db.guide.create({ data: { title: prefix, slug: prefix, sectionId: section.id, status: "PUBLISHED", content: "Public learning preview only." } })).id;
});
test.afterAll(async () => {
  if (guideId) {
    const offer = await db.guideDownload.findUnique({ where: { guideId } });
    for (const key of [offer?.fileKey, offer?.previewKey]) if (key) await new LocalStorageDriver().delete(key);
    await db.guideOrder.deleteMany({ where: { guideId } });
    await db.guide.delete({ where: { id: guideId } });
  }
  await db.manualPaymentMethod.deleteMany({ where: { label: prefix } });
  if (adminId) { await db.auditLog.deleteMany({ where: { adminId } }); await db.admin.delete({ where: { id: adminId } }); }
  await db.$disconnect(); await pool.end();
});
test("private upload, preview, manual review, download and revocation", async ({ page, browser }, info) => {
  await page.goto("/admin/login");
  await page.getByLabel(/^Email/).fill(email); await page.getByLabel(/^Password/).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click(); await expect(page).toHaveURL(/\/admin$/);
  await page.goto("/admin/guide-sales");
  const add = page.locator("form").filter({ has: page.getByRole("heading", { name: "Add payment method" }) });
  await add.getByLabel("kind", { exact: true }).selectOption("PAYBILL");
  await add.getByLabel("label", { exact: true }).fill(prefix);
  await add.getByLabel("destination", { exact: true }).fill("TEST-ONLY");
  await add.getByLabel("account", { exact: true }).fill("TEST-ACCOUNT");
  await add.getByLabel("Enabled", { exact: true }).check();
  await add.getByRole("button", { name: "Save payment method" }).click();
  await expect(page.getByRole("heading", { name: prefix, exact: true })).toBeVisible();
  const pdf = await PDFDocument.create(); pdf.addPage().drawText("Preview page"); pdf.addPage().drawText("Private paid learning material");
  await page.goto("/admin/guides/" + guideId);
  await page.getByLabel("file", { exact: true }).setInputFiles({ name: "original-preparation.pdf", mimeType: "application/pdf", buffer: Buffer.from(await pdf.save()) });
  await page.getByLabel("Enable purchases when this guide is published").check();
  await page.getByRole("button", { name: "Save paid download" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved. Full file stays private.");
  const guest = await browser.newContext(), viewer = await guest.newPage();
  const deniedUpload = await guest.request.post("/api/admin/guide-file"); expect([401,403]).toContain(deniedUpload.status());
  await viewer.goto("/guides/" + prefix);
  await expect(viewer.getByRole("heading", { name: "Preview and get the full guide" })).toBeVisible();
  const preview = await guest.request.get("/api/guide-preview/" + guideId);
  expect(preview.ok()).toBeTruthy(); expect((await PDFDocument.load(await preview.body())).getPageCount()).toBe(1);
  const offer = await db.guideDownload.findUniqueOrThrow({ where: { guideId } });
  expect((await guest.request.get("/api/media/" + offer.fileKey)).status()).not.toBe(200);
  for (const width of [390,1440]) {
    await viewer.setViewportSize({width,height:900}); expect(await viewer.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    await viewer.screenshot({ path: info.outputPath(`guide-sale-${width}.png`), fullPage: true });
  }
  await viewer.getByLabel("Your name", { exact: true }).fill("Test Buyer");
  await viewer.getByLabel("Email", { exact: true }).fill(email);
  await viewer.getByRole("button", { name: "Get payment instructions" }).click();
  await expect(viewer).toHaveURL(/\/guide-orders\/[a-f0-9]{64}$/);
  const token = viewer.url().split("/").pop()!;
  const download = "/api/guide-download/" + token;
  expect((await guest.request.get(download)).status()).toBe(403);
  await viewer.getByLabel("Payment transaction reference").fill("TEST-PAYMENT-123");
  await viewer.getByRole("button", { name: /submit for review/ }).click();
  await expect(viewer.getByText(/Your payment is awaiting admin verification/)).toBeVisible();
  expect((await guest.request.get(download)).status()).toBe(403);
  await page.goto("/admin/guide-sales");
  const review = page.locator("form").filter({has: page.getByRole("button", {name: "Apply decision"})});
  await review.getByRole("button", {name: "Apply decision"}).click();
  await expect(review.getByText(/Check the payment in your account/)).toBeVisible();
  await review.getByLabel("verifiedReference", {exact: true}).fill("TEST-PAYMENT-123");
  await review.getByRole("checkbox").check(); await review.getByRole("button", {name: "Apply decision"}).click();
  await expect(review.getByLabel("Review decision")).toHaveValue("REVOKED");
  await viewer.reload(); await expect(viewer.getByRole("link", {name:"Download full guide"})).toBeVisible();
  const full = await guest.request.get(download); expect(full.status()).toBe(200);
  expect(full.headers()["cache-control"]).toContain("no-store"); expect((await PDFDocument.load(await full.body())).getPageCount()).toBe(2);
  await review.getByRole("button", {name: "Apply decision"}).click();
  await expect.poll(async () => (await db.guideOrder.findFirstOrThrow({ where: { guideId } })).status).toBe("REVOKED");
  await expect(review).toHaveCount(0); expect((await guest.request.get(download)).status()).toBe(403);
  await guest.close();
});
