import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { getStorage } from "../src/lib/storage";

const run = randomBytes(5).toString("hex");
const prefix = `test-study-${run}`;
const email = `${prefix}@example.invalid`;
const password = randomBytes(24).toString("base64url");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=", "base64");
let adminId: string;

test.beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Use an isolated local database for this test.");
  adminId = (await prisma.admin.create({ data: { name: "Study hierarchy test", email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } })).id;
});
test.afterAll(async () => {
  if (adminId) {
    await prisma.guide.deleteMany({ where: { createdByAdminId: adminId } });
    await prisma.platform.deleteMany({ where: { slug: { startsWith: prefix } } });
    await prisma.guideCategory.deleteMany({ where: { slug: { startsWith: prefix } } });
    await prisma.section.deleteMany({where:{slug:{startsWith:prefix}}});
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



test("Study in USA preserves FAFSA and supports no-code child pages", async ({page,browser},info)=>{
const context=await browser.newContext();const viewer=await context.newPage();const hub=await prisma.section.findUniqueOrThrow({where:{slug:"study-in-usa"}});const fafsa=await prisma.section.findUniqueOrThrow({where:{slug:"fafsa"}});expect(fafsa.parentId).toBe(hub.id);
await viewer.goto("/study-in-usa");await expect(viewer.getByRole("heading",{name:"Study in USA",exact:true})).toBeVisible();const children=viewer.getByRole("region",{name:"Subcategories"});for(const title of ["FAFSA & Financial Aid","Schools & Admissions","Scholarships","Application Guides","Student Banking & BankMobile","Classes & Support"]){await expect(children.getByRole("heading",{name:title,exact:true})).toBeVisible();}
await children.getByRole("link",{name:/FAFSA & Financial Aid/}).click();await expect(viewer).toHaveURL(/\/fafsa$/);await expect(viewer.getByRole("heading",{name:"FAFSA & Financial Aid",exact:true})).toBeVisible();await expect(viewer.locator('nav[aria-label="Breadcrumb"]').getByRole("link",{name:"Study in USA",exact:true})).toBeVisible();for(const slug of ["fafsa-schools-actively-admitting","fafsa-bankmobile-setup","fafsa-bankmobile-account-help"]){await expect(viewer.locator('[id="'+slug+'"]')).toBeVisible();}
const oldGuide=await prisma.guide.findFirstOrThrow({where:{sectionId:fafsa.id,status:"PUBLISHED"}});await viewer.goto("/guides/"+oldGuide.slug);await expect(viewer.getByRole("heading",{name:oldGuide.title,exact:true})).toBeVisible();await viewer.goto("/guides?section=study-in-usa");await expect(viewer.locator('a[href="/guides/'+oldGuide.slug+'"]')).toBeVisible();
await page.goto("/admin/login");await page.getByLabel(/^Email/).fill(email);await page.getByLabel(/^Password/).fill(password);await page.getByRole("button",{name:"Sign in",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);
await page.goto("/admin/sections/new");await page.getByLabel(/^Name/).fill("TEST STUDY TOPIC");await page.getByLabel("URL name",{exact:true}).fill(prefix);await page.getByLabel("Parent category",{exact:true}).selectOption(hub.id);await page.getByRole("button",{name:"Create category",exact:true}).click();await expect(page).toHaveURL(/\/admin\/sections\/[a-f0-9-]+$/);const editor=page.url();await viewer.goto("/study-in-usa");await expect(viewer.getByRole("heading",{name:"TEST STUDY TOPIC",exact:true})).toBeVisible();await viewer.goto("/" );await expect(viewer.locator('a[href="/'+prefix+'"]')).toHaveCount(0);
const childId=(await prisma.section.findUniqueOrThrow({where:{slug:prefix}})).id;
await page.getByLabel("Parent category",{exact:true}).evaluate((element,id)=>{const option=document.createElement("option");option.value=id;option.textContent="Invalid self parent";element.appendChild(option)},childId);await page.getByLabel("Parent category",{exact:true}).selectOption(childId);await save(page,"Save category");await expect(page.getByText("Choose a different main category as the parent.",{exact:true}).first()).toBeVisible();expect((await prisma.section.findUniqueOrThrow({where:{id:childId}})).parentId).toBe(hub.id);await page.getByLabel("Parent category",{exact:true}).selectOption(hub.id);
await page.getByLabel(/^Name/).fill("TEST STUDY TOPIC UPDATED");await save(page,"Save category");await viewer.goto("/"+prefix);await expect(viewer.getByRole("heading",{name:"TEST STUDY TOPIC UPDATED",exact:true})).toBeVisible();await page.getByRole("checkbox",{name:"Active",exact:true}).uncheck();await save(page,"Save category");await viewer.goto("/study-in-usa");await expect(viewer.getByRole("heading",{name:"TEST STUDY TOPIC UPDATED",exact:true})).toHaveCount(0);await viewer.goto("/"+prefix);await expect(viewer.getByRole("heading",{name:"404",exact:true})).toBeVisible();
await page.goto(editor);page.once("dialog",d=>d.accept());await page.getByRole("button",{name:"Delete category",exact:true}).click();await expect(page).toHaveURL(/\/admin\/sections$/);expect(await prisma.section.count({where:{slug:prefix}})).toBe(0);
await viewer.goto("/study-in-usa");for(const width of [390,768,1440]){await viewer.setViewportSize({width,height:900});expect(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await viewer.screenshot({path:info.outputPath('study-'+width+'.png'),fullPage:true});}
await viewer.setViewportSize({width:390,height:844});await viewer.getByRole("button",{name:"Open menu",exact:true}).click();await expect(viewer.locator('#mobile-nav-panel').getByRole("link",{name:"Study in USA",exact:true})).toBeVisible();await expect(viewer.locator('#mobile-nav-panel').getByRole("link",{name:"FAFSA & Financial Aid",exact:true})).toHaveCount(0);
await context.close();});
