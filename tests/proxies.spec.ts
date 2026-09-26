import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { getStorage } from "../src/lib/storage";

const run = randomBytes(5).toString("hex");
const prefix = `test-proxies-${run}`;
const email = `${prefix}@example.invalid`;
const password = randomBytes(24).toString("base64url");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=", "base64");
let adminId: string;

test.beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Use an isolated local database for this test.");
  adminId = (await prisma.admin.create({ data: { name: "Proxy CMS test", email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } })).id;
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


test("proxy CMS publishes providers, types, guides and comparison changes immediately", async ({page,browser},info)=>{
const context=await browser.newContext();const viewer=await context.newPage();
const section=await prisma.section.findUniqueOrThrow({where:{slug:"proxies"}});
await page.goto("/admin/login");await page.getByLabel(/^Email/).fill(email);await page.getByLabel(/^Password/).fill(password);await page.getByRole("button",{name:"Sign in",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);
await page.goto("/admin/proxies/categories/new?type=PROXY_TYPE");await page.getByLabel("Name",{exact:true}).fill("TEST PROXY TYPE");await page.getByLabel("URL name",{exact:true}).fill(prefix+"-type");await page.getByLabel("Pricing model",{exact:true}).fill("Type pricing example");await page.getByRole("checkbox",{name:"Published",exact:true}).check();await save(page,"Save category");await expect(page).toHaveURL(/\/admin\/proxies\/categories\/[a-f0-9-]+$/);const typeEditor=page.url();const type=await prisma.guideCategory.findUniqueOrThrow({where:{slug:prefix+"-type"}});
await viewer.goto("/proxies/types/"+prefix+"-type");await expect(viewer.getByText("Type pricing example",{exact:true})).toBeVisible();
await page.goto("/admin/platforms/new?section=proxies");await expect(page.getByLabel("Kind",{exact:true})).toHaveValue("PROXY");await page.getByLabel(/^Name/).fill("TEST PROXY PROVIDER");await page.getByLabel("Slug",{exact:true}).fill(prefix);await page.getByRole("checkbox",{name:"TEST PROXY TYPE",exact:true}).check();await page.getByLabel("Overview",{exact:true}).fill("Temporary provider created through the admin portal.");await page.getByLabel("Official URL",{exact:true}).fill("https://example.com");await page.getByLabel("Pricing model",{exact:true}).fill("CMS pricing example");await page.getByLabel("Meta title",{exact:true}).fill("Proxy CMS SEO test");
await page.locator('input[name="logoUrl"]').locator("..").locator('input[type="file"]').setInputFiles({name:"proxy.png",mimeType:"image/png",buffer:png});await expect(page.locator('input[name="logoUrl"]')).not.toHaveValue("");
await page.getByRole("button",{name:"Create draft",exact:true}).click();await expect(page).toHaveURL(/\/admin\/platforms\/[a-f0-9-]+$/);const providerEditor=page.url();const provider=await prisma.platform.findUniqueOrThrow({where:{slug:prefix}});
await viewer.goto("/proxies/"+prefix);await expect(viewer.getByRole("heading",{name:"404",exact:true})).toBeVisible();await page.getByRole("button",{name:"Publish",exact:true}).click();await expect(page.getByRole("button",{name:"Unpublish",exact:true})).toBeVisible();await viewer.goto("/proxies/"+prefix);await expect(viewer).toHaveTitle(/Proxy CMS SEO test/);await expect(viewer.getByText("CMS pricing example",{exact:true})).toBeVisible();
await viewer.goto("/proxies/compare?a="+provider.id);await expect(viewer.getByRole("cell",{name:"CMS pricing example",exact:true})).toBeVisible();
await page.getByLabel("Pricing model",{exact:true}).fill("Updated CMS price");await page.getByRole("checkbox",{name:"Feature on the section landing page",exact:true}).check();await save(page,"Save changes");await viewer.reload();await expect(viewer.getByRole("cell",{name:"Updated CMS price",exact:true})).toBeVisible();
await page.goto("/admin/proxies/categories/new?type=PROXY_USE_CASE");await page.getByLabel("Name",{exact:true}).fill("TEST PROXY USE CASE");await page.getByLabel("URL name",{exact:true}).fill(prefix+"-use-case");await page.getByRole("checkbox",{name:"Published",exact:true}).check();await save(page,"Save category");await expect(page).toHaveURL(/\/admin\/proxies\/categories\/[a-f0-9-]+$/);const caseEditor=page.url();const useCase=await prisma.guideCategory.findUniqueOrThrow({where:{slug:prefix+"-use-case"}});
await page.goto("/admin/guides/new");await page.getByLabel(/^Title/).fill("TEST PROXY GUIDE "+run);await page.getByLabel("Slug",{exact:true}).fill(prefix+"-guide");await page.getByLabel(/^Section/).selectOption(section.id);await page.getByLabel("Category",{exact:true}).selectOption(useCase.id);await page.getByLabel("Platform",{exact:true}).selectOption(provider.id);await page.getByLabel("Body",{exact:true}).fill("## Authorized testing\n\nUse test data and verify your application configuration.");await page.getByRole("button",{name:"Create draft",exact:true}).click();await expect(page).toHaveURL(/\/admin\/guides\/[a-f0-9-]+$/);const guideEditor=page.url();await page.getByRole("button",{name:"Publish",exact:true}).click();await expect(page.getByRole("button",{name:"Unpublish",exact:true})).toBeVisible();
await viewer.goto("/proxies/use-cases/"+prefix+"-use-case");await expect(viewer.getByRole("heading",{name:"TEST PROXY GUIDE "+run,exact:true})).toBeVisible();await viewer.goto("/proxies/"+prefix);await expect(viewer.getByRole("heading",{name:"TEST PROXY GUIDE "+run,exact:true})).toBeVisible();await viewer.goto("/search?q=TEST+PROXY+PROVIDER");await expect(viewer.getByRole("link",{name:/TEST PROXY PROVIDER/})).toBeVisible();
for(const route of ["/proxies","/proxies/compare?a="+provider.id,"/proxies/providers"]){await viewer.goto(route);for(const width of [390,768,1440]){await viewer.setViewportSize({width,height:900});expect(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}await viewer.screenshot({path:info.outputPath(route.includes("compare")?"comparison.png":route.includes("providers")?"providers.png":"hub.png"),fullPage:true});}
await page.goto(typeEditor);await page.getByRole("checkbox",{name:"Published",exact:true}).uncheck();await save(page,"Save category");await viewer.goto("/proxies/"+prefix);await expect(viewer.getByRole("heading",{name:"404",exact:true})).toBeVisible();await viewer.goto("/search?q=TEST+PROXY+PROVIDER");await expect(viewer.getByRole("link",{name:/TEST PROXY PROVIDER/})).toHaveCount(0);const xml=await(await context.request.get("/sitemap.xml")).text();expect(xml).not.toContain("/proxies/"+prefix+"<");
await page.goto(guideEditor);await remove(page);await expect(page).toHaveURL(/\/admin\/guides$/);await page.goto(providerEditor);await remove(page);await expect(page).toHaveURL(/\/admin\/platforms$/);
for(const url of [typeEditor,caseEditor]){await page.goto(url);await page.getByLabel("Actions",{exact:true}).click();page.once("dialog",d=>d.accept());await page.getByRole("button",{name:"Delete empty item",exact:true}).click();await expect(page).toHaveURL(/\/admin\/proxies\/categories\?type=/);}
expect(await prisma.guideCategory.count({where:{id:{in:[type.id,useCase.id]}}})).toBe(0);await context.close();
});
