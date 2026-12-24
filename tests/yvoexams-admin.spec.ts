import "dotenv/config";
import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";

// Needs a local database with migrations applied (refuses anything else).
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter: new PrismaPg(pool) });
const prefix = "test-yvo-" + randomBytes(5).toString("hex");
const password = randomBytes(24).toString("hex");
const admins: Record<"SUPER_ADMIN" | "SUPPORT" | "EDITOR", { id: string; email: string }> = {} as never;
let enquiryId: string;
const enquiryEmail = `${prefix}@example.invalid`;

test.beforeAll(async () => {
  if (!["localhost", "127.0.0.1"].includes(new URL(process.env.DATABASE_URL!).hostname)) throw Error("Local database required");
  for (const role of ["SUPER_ADMIN", "SUPPORT", "EDITOR"] as const) {
    const email = `${prefix}-${role.toLowerCase()}@example.invalid`;
    admins[role] = { email, id: (await db.admin.create({ data: { name: `${prefix} ${role}`, email, passwordHash: await hashPassword(password), role, isActive: true } })).id };
  }
  enquiryId = (await db.examEnquiry.create({ data: { name: prefix, email: enquiryEmail, exam: "FE Exam", interest: "tutoring", contactMethod: "phone", phone: "+44 20 0000 0000", message: "Exam <b>in</b> May", sourcePath: "/exams/fe-exam", consentAt: new Date() } })).id;
});

test.afterAll(async () => {
  if (enquiryId) await db.examEnquiry.deleteMany({ where: { id: enquiryId } });
  const ids = Object.values(admins).map((a) => a.id);
  await db.auditLog.deleteMany({ where: { adminId: { in: ids } } });
  await db.adminSession.deleteMany({ where: { adminId: { in: ids } } });
  await db.admin.deleteMany({ where: { id: { in: ids } } });
  await db.$disconnect();
  await pool.end();
});

async function signIn(page: import("@playwright/test").Page, email: string) {
  await page.goto("/admin/login");
  await page.getByLabel(/^Email/).fill(email);
  await page.getByLabel(/^Password/).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test("signed-out visitors cannot see enquiries", async ({ page }) => {
  await page.goto("/admin/exam-enquiries");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("link", { name: enquiryEmail })).toHaveCount(0);
});

test("admin reviews an enquiry and updates its status (audited)", async ({ page }) => {
  await signIn(page, admins.SUPER_ADMIN.email);
  await page.getByRole("link", { name: "Exam enquiries" }).click();
  await expect(page).toHaveURL(/\/admin\/exam-enquiries/);
  const card = page.locator("div").filter({ has: page.getByRole("link", { name: enquiryEmail }) }).filter({ has: page.getByLabel("Enquiry status") }).last();
  await expect(card).toContainText("FE Exam");
  await expect(card).toContainText("+44 20 0000 0000");
  await expect(card).toContainText("Exam <b>in</b> May"); // shown as text, not HTML
  await card.getByLabel("Enquiry status").selectOption("CONTACTED");
  await card.getByLabel("Internal note").fill("Called back");
  await card.getByRole("button", { name: "Save" }).click();
  await expect(card.getByRole("status")).toContainText("Enquiry updated.");
  const row = await db.examEnquiry.findUniqueOrThrow({ where: { id: enquiryId } });
  expect(row.status).toBe("CONTACTED");
  expect(row.adminNote).toBe("Called back");
  expect(await db.auditLog.count({ where: { adminId: admins.SUPER_ADMIN.id, action: "exam.enquiry.update", entityId: enquiryId } })).toBe(1);
  await page.goto("/admin/exam-enquiries?status=CONTACTED");
  await expect(page.getByRole("link", { name: enquiryEmail })).toBeVisible();
  await page.goto("/admin/exam-enquiries?status=NEW");
  await expect(page.getByRole("link", { name: enquiryEmail })).toHaveCount(0);
});

test("support can read but not edit; editors cannot open it", async ({ browser }) => {
  const support = await browser.newPage();
  await signIn(support, admins.SUPPORT.email);
  await support.goto("/admin/exam-enquiries");
  await expect(support.getByRole("link", { name: enquiryEmail })).toBeVisible();
  await expect(support.getByLabel("Enquiry status")).toHaveCount(0);
  await support.close();

  const editor = await browser.newPage();
  await signIn(editor, admins.EDITOR.email);
  await expect(editor.getByRole("link", { name: "Exam enquiries" })).toHaveCount(0);
  await editor.goto("/admin/exam-enquiries");
  await expect(editor.getByRole("link", { name: enquiryEmail })).toHaveCount(0);
  await editor.close();
});
