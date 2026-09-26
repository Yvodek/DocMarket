import "dotenv/config";
import {test,expect,type Page} from "@playwright/test";
import {randomBytes} from "node:crypto";
import pg from "pg";
import {PrismaPg} from "@prisma/adapter-pg";
import {PrismaClient, Prisma} from "../src/generated/prisma/client";
import {hashPassword} from "../src/lib/auth/password";
import {contactChannels, CONTACT_DEFAULTS, safeChannelUrl} from "../src/lib/contact-config";
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
const db=new PrismaClient({adapter:new PrismaPg(pool)});
const email=`test-contact-${randomBytes(5).toString("hex")}@example.invalid`;
const password=randomBytes(24).toString("base64url");
let adminId:string;
let original: Awaited<ReturnType<typeof db.settings.findUnique>>;
test.beforeAll(async()=>{
 if(!["127.0.0.1","localhost"].includes(new URL(process.env.DATABASE_URL!).hostname))throw Error("Local database required");
 original=await db.settings.findUnique({where:{id:"default"}});
 adminId=(await db.admin.create({data:{email,name:"Contact test",passwordHash:await hashPassword(password),role:"SUPER_ADMIN",isActive:true}})).id;
});
test.afterAll(async()=>{
 if(original) await db.settings.update({where:{id:"default"},data:{telegramUrl:original.telegramUrl,whatsappUrl:original.whatsappUrl,contactConfig:original.contactConfig ?? Prisma.DbNull}});
 if(adminId){await db.auditLog.deleteMany({where:{adminId}});await db.admin.delete({where:{id:adminId}});}
 await db.$disconnect();await pool.end();
});
async function save(page:Page){await Promise.all([page.waitForResponse(r=>r.request().method()==="POST"&&r.url()===page.url()),page.getByRole("button",{name:"Save settings",exact:true}).click()]);}
test("shared contact settings publish safely and work on mobile",async({page,browser},info)=>{
 expect(safeChannelUrl("javascript:alert(1)","telegram")).toBeNull();
 expect(safeChannelUrl("https://t.me.attacker.com/channel","telegram")).toBeNull();
 expect(contactChannels({...CONTACT_DEFAULTS,whatsappEnabled:true,telegramEnabled:true,whatsappUrl:null,telegramUrl:""})).toHaveLength(0);
 await page.goto("/admin/login");await page.getByLabel(/^Email/).fill(email);await page.getByLabel(/^Password/).fill(password);await page.getByRole("button",{name:"Sign in",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);await page.goto("/admin/settings");
 await page.getByLabel("WhatsApp URL",{exact:true}).fill("");await page.getByLabel("Telegram URL",{exact:true}).fill("");await page.getByLabel("Enable WhatsApp",{exact:true}).check();await page.getByLabel("Enable Telegram",{exact:true}).check();await save(page);
 const context=await browser.newContext();const viewer=await context.newPage();await viewer.goto("/");await expect(viewer.locator("[data-contact-floating]")).toHaveCount(0);
 await page.getByLabel("WhatsApp URL",{exact:true}).fill("https://wa.me/15551234567");await page.getByLabel("Telegram URL",{exact:true}).fill("https://t.me/example");await page.getByLabel("Main message",{exact:true}).fill("Our support team is here");await page.getByLabel("Floating button text",{exact:true}).fill("Ask our team");await page.getByLabel("WhatsApp button text",{exact:true}).fill("Chat with our team");
 for(const label of ["Enable floating widget","Header help link","Footer contact buttons","Homepage help section","Section-page help section","Guide/resource help section"])await page.getByLabel(label,{exact:true}).check();await save(page);
 await viewer.reload();const floating=viewer.locator("[data-contact-floating]");await expect(floating).toHaveText("Ask our team");await floating.click();const dialog=viewer.getByRole("dialog");await expect(dialog.getByRole("heading")).toHaveText("Our support team is here");await expect(dialog.getByRole("link",{name:/Chat with our team/})).toHaveAttribute("href","https://wa.me/15551234567");await expect(dialog.getByRole("link",{name:/Join us on Telegram/})).toHaveAttribute("href","https://t.me/example");await viewer.keyboard.press("Escape");await expect(dialog).toHaveCount(0);await expect(floating).toBeFocused();
 await expect(viewer.locator("footer").getByRole("link",{name:/Chat with our team/})).toBeVisible();await expect(viewer.getByRole("region",{name:"Need Help? Talk to Us"})).toBeVisible();
 await viewer.setViewportSize({width:1440,height:900});await floating.click();await viewer.screenshot({path:info.outputPath("contact-desktop.png")});await viewer.keyboard.press("Escape");
 await viewer.setViewportSize({width:390,height:844});await floating.click();await expect(dialog).toBeVisible();expect(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await viewer.screenshot({path:info.outputPath("contact-mobile.png")});await dialog.getByRole("button",{name:"Close contact options"}).click();
 await viewer.goto("/marketplace");await expect(floating).toBeVisible();await expect(viewer.getByRole("region",{name:"Need Help? Talk to Us"})).toBeVisible();
 await page.getByLabel("Enable WhatsApp",{exact:true}).uncheck();await save(page);await viewer.reload();await floating.click();await expect(dialog.getByRole("link")).toHaveCount(1);
 await page.getByLabel("Enable floating widget",{exact:true}).uncheck();await save(page);await viewer.reload();await expect(floating).toHaveCount(0);await viewer.setViewportSize({width:1440,height:900});await viewer.locator("header").getByRole("button",{name:"Ask our team",exact:true}).click();await expect(dialog).toBeVisible();
 await page.getByLabel("Telegram URL",{exact:true}).fill("https://example.com/invalid");await save(page);await expect(page.getByText(/Enter a complete HTTPS Telegram/)).toBeVisible();expect((await db.settings.findUniqueOrThrow({where:{id:"default"}})).telegramUrl).toBe("https://t.me/example");
 await page.getByLabel("Telegram URL",{exact:true}).fill("");await save(page);await viewer.reload();await expect(viewer.locator("header").getByRole("button",{name:"Ask our team",exact:true})).toHaveCount(0);await expect(viewer.locator('a[href="https://wa.me/15551234567"],a[href="https://t.me/example"]')).toHaveCount(0);
 await context.close();
});
