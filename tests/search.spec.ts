import "dotenv/config";
import { test, expect, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/auth/password";
import { getStorage } from "../src/lib/storage";

const run = randomBytes(5).toString("hex");
const prefix = `test-search-${run}`;
const email = `${prefix}@example.invalid`;
const password = randomBytes(24).toString("base64url");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=", "base64");
let adminId: string;

test.beforeAll(async () => {
  const url = new URL(process.env.DATABASE_URL || "");
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) throw new Error("Use an isolated local database for this test.");
  adminId = (await prisma.admin.create({ data: { name: "Search CMS test", email, passwordHash: await hashPassword(password), role: "SUPER_ADMIN", isActive: true } })).id;
});
test.afterAll(async () => {
  if (adminId) {
    await prisma.guide.deleteMany({ where: { OR: [{createdByAdminId: adminId},{slug:{startsWith:prefix}}] } });
    await prisma.resource.deleteMany({where:{slug:{startsWith:prefix}}});
    await prisma.class.deleteMany({where:{slug:{startsWith:prefix}}});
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



test("complete published search, relations, pagination and CMS updates", async ({page,browser},info)=>{
const context=await browser.newContext();const viewer=await context.newPage();const section=await prisma.section.findUniqueOrThrow({where:{slug:"marketplace"}});const term="SearchService"+run;
const category=await prisma.guideCategory.create({data:{name:"Search fixture category",slug:prefix+"-category",sectionId:section.id,isDirectory:true,directoryType:"PLATFORM",isActive:true}});
await prisma.guideCategory.create({data:{name:"Product niche "+run,slug:prefix+"-niche",sectionId:section.id,isDirectory:true,directoryType:"NICHE",isActive:true,details:{exampleProducts:"Productword"+run}}});
const provider=await prisma.platform.create({data:{name:term,slug:prefix,kind:"MARKETPLACE",sectionId:section.id,status:"PUBLISHED",categories:{connect:{id:category.id}},overview:"Complete overview line one.\n\nA second paragraph describing the service in detail.",countries:["Testland"+run],paymentMethods:["Wallet"+run],marketplaceDetails:{fees:"Pricingword"+run},faq:[{q:"Question",a:"Faqword"+run}]}});
for(let i=0;i<10;i++)await prisma.platform.create({data:{name:"A "+term+" alternative "+String(i).padStart(2,"0"),slug:prefix+"-"+i,sectionId:section.id,kind:"MARKETPLACE",status:"PUBLISHED",categories:{connect:{id:category.id}}}});
await prisma.platform.create({data:{name:term+" DRAFT",slug:prefix+"-draft",sectionId:section.id,status:"DRAFT",categories:{connect:{id:category.id}}}});
const linked=await prisma.guide.create({data:{slug:prefix+"-guide",title:"Preparing a payment request "+run,sectionId:section.id,platformId:provider.id,status:"PUBLISHED",content:"## Detailed instructions\n\nBodyword"+run+" is found only in the guide body.",faq:[{q:"Help",a:"Guidefaq"+run}],publishedAt:new Date()}});
await prisma.guide.create({data:{slug:prefix+"-hidden-guide",title:term+" private instructions",sectionId:section.id,status:"DRAFT",content:term}});
await prisma.resource.create({data:{slug:prefix+"-resource",name:term+" official resource",description:"A complete description with useful context that must remain visible without a one-line clamp.",category:"PAYMENT_PROCESSOR",status:"PUBLISHED",officialUrl:"https://example.com",fees:"Feeword"+run,requirements:"Resource requirements entered in the CMS."}});
await prisma.class.create({data:{slug:prefix+"-class",title:term+" training",description:"Training for the service",whatYouLearn:"Lessonword"+run,category:"MARKETPLACE",status:"PUBLISHED",durationMinutes:60,priceCents:2500,currency:"USD"}});
await viewer.goto("/search?q="+term);await expect(viewer.getByRole("link",{name:"Products & services (11)",exact:true})).toBeVisible();await expect(viewer.locator("article h3").first()).toHaveText(term);await expect(viewer.getByRole("heading",{name:linked.title,exact:true})).toBeVisible();await expect(viewer.getByRole("heading",{name:term+" DRAFT",exact:true})).toHaveCount(0);await viewer.getByText("Read overview",{exact:true}).click();await expect(viewer.getByText("A second paragraph describing the service in detail.",{exact:true})).toBeVisible();
await viewer.getByRole("link",{name:"Products & services (11)",exact:true}).click();await expect(viewer.locator("article")).toHaveCount(8);const first=await viewer.locator("article h3").allTextContents();await viewer.getByRole("navigation",{name:"Pagination",exact:true}).getByRole("link",{name:"2",exact:true}).click();await expect(viewer.locator("article")).toHaveCount(3);const second=await viewer.locator("article h3").allTextContents();expect(new Set([...first,...second]).size).toBe(11);
for(const [query,title] of [["Productword"+run,"Product niche "+run],["Pricingword"+run,term],["Faqword"+run,term],["Testland"+run,term],["Wallet"+run,term],["Bodyword"+run,linked.title],["Guidefaq"+run,linked.title],["Feeword"+run,term+" official resource"],["Lessonword"+run,term+" training"]]){await viewer.goto("/search?q="+query);await expect(viewer.getByRole("heading",{name:title,exact:true})).toBeVisible();}
await viewer.goto("/search?q="+term);for(const width of [390,768,1440]){await viewer.setViewportSize({width,height:900});expect(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await viewer.screenshot({path:info.outputPath('search-'+width+'.png'),fullPage:true});}
await page.goto("/admin/login");await page.getByLabel(/^Email/).fill(email);await page.getByLabel(/^Password/).fill(password);await page.getByRole("button",{name:"Sign in",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);await page.goto("/admin/platforms/"+provider.id);await page.getByLabel("Overview",{exact:true}).fill("Updatedword"+run+" published via the real CMS.");await save(page,"Save changes");await viewer.goto("/search?q=Updatedword"+run);await expect(viewer.getByRole("heading",{name:term,exact:true})).toBeVisible();await page.getByRole("button",{name:"Unpublish",exact:true}).click();await expect(page.getByRole("button",{name:"Publish",exact:true})).toBeVisible();await viewer.reload();await expect(viewer.getByRole("heading",{name:term,exact:true})).toHaveCount(0);
await prisma.guideCategory.update({where:{id:category.id},data:{isActive:false}});await viewer.goto("/search?q="+term+"&type=platforms");await expect(viewer.locator("article")).toHaveCount(0);
for(const query of ["%","_","' OR 1=1 --"]){await viewer.goto("/search?q="+encodeURIComponent(query)+"&type=platforms");await expect(viewer.getByRole("heading",{name:term,exact:true})).toHaveCount(0);}
await context.close();});
