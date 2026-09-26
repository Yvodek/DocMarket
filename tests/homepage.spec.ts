import "dotenv/config";
import {test,expect,type Page} from "@playwright/test";
import {randomBytes} from "node:crypto";
import pg from "pg";
import {PrismaPg} from "@prisma/adapter-pg";
import {PrismaClient,Prisma} from "../src/generated/prisma/client";
import {getStorage} from "../src/lib/storage";
import {hashPassword} from "../src/lib/auth/password";
import {featureState,homeConfigSchema,DEFAULT_HOME,safeHomeUrl} from "../src/lib/homepage-config";
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});const db=new PrismaClient({adapter:new PrismaPg(pool)});
const prefix="test-home-"+randomBytes(5).toString("hex"),email=prefix+"@example.invalid",password=randomBytes(24).toString("hex");
let adminId:string,guideId:string,platformId:string;let original:Awaited<ReturnType<typeof db.settings.findUnique>>;
test.beforeAll(async()=>{
 if(!["127.0.0.1","localhost"].includes(new URL(process.env.DATABASE_URL!).hostname))throw Error("Local database required");
 original=await db.settings.findUnique({where:{id:"default"}});
 adminId=(await db.admin.create({data:{name:"Homepage test",email,passwordHash:await hashPassword(password),role:"SUPER_ADMIN",isActive:true}})).id;
 const section=await db.section.findUniqueOrThrow({where:{slug:"remote-work"}});
 guideId=(await db.guide.create({data:{title:prefix+" guide",slug:prefix+"-guide",sectionId:section.id,status:"PUBLISHED",content:"Test content",shortDescription:"A source description",publishedAt:new Date()}})).id;
 platformId=(await db.platform.create({data:{name:prefix+" platform",slug:prefix+"-platform",sectionId:section.id,status:"PUBLISHED",tagline:"Source platform description"}})).id;
});
test.afterAll(async()=>{
 await db.homeFeature.deleteMany({where:{OR:[{title:{startsWith:prefix}},{guideId},{platformId}]}});
 await db.guide.deleteMany({where:{slug:{startsWith:prefix}}});await db.platform.deleteMany({where:{slug:{startsWith:prefix}}});
 if(original)await db.settings.update({where:{id:"default"},data:{homepageConfig:original.homepageConfig??Prisma.DbNull}});
 if(adminId){const media=await db.mediaAsset.findMany({where:{uploadedByAdminId:adminId}});for(const asset of media)await getStorage().delete(asset.key);await db.mediaAsset.deleteMany({where:{uploadedByAdminId:adminId}});await db.auditLog.deleteMany({where:{adminId}});await db.admin.delete({where:{id:adminId}});}
 await db.$disconnect();await pool.end();
});
async function save(page:Page,name:string){await Promise.all([page.waitForResponse(r=>r.request().method()==="POST"&&r.url()===page.url()),page.getByRole("button",{name,exact:true}).click()]);}
async function pin(page:Page,type:string,sourceId:string,title:string,priority:number,published=true){
 await page.getByRole("button",{name:"Pin to homepage",exact:true}).click();await page.getByLabel("Content type",{exact:true}).selectOption(type);
 if(type!=="CUSTOM"){await page.getByLabel("Search content",{exact:true}).fill(prefix);await page.getByRole("button",{name:"Find content",exact:true}).click();await expect(page.getByLabel("Content item",{exact:true}).locator(`option[value="${sourceId}"]`)).toHaveCount(1);await page.getByLabel("Content item",{exact:true}).selectOption(sourceId);}
 await page.getByLabel("Featured title",{exact:true}).fill(title);await page.getByLabel("Priority",{exact:true}).fill(String(priority));await page.getByLabel("CTA text",{exact:true}).fill("Explore test feature");
 if(type==="CUSTOM")await page.getByLabel("CTA destination",{exact:true}).fill("/guides");
 if(published)await page.getByLabel("Published on homepage",{exact:true}).check();
}
test("homepage pinning, order, publishing, scheduling, fallback and responsive layouts",async({page,browser},info)=>{
 expect(safeHomeUrl("javascript:alert(1)")).toBeFalsy();expect(safeHomeUrl("//evil.example")).toBeFalsy();expect(safeHomeUrl("/admin/settings")).toBeFalsy();expect(homeConfigSchema.safeParse({...DEFAULT_HOME,heroButtons:[{text:"X",href:"javascript:1"}]}).success).toBeFalsy();
 const now=new Date();expect(featureState({isPublished:true,isActive:true,startsAt:now,endsAt:new Date(now.getTime()+100)},now)).toBe("Live");expect(featureState({isPublished:true,isActive:true,startsAt:null,endsAt:now},now)).toBe("Expired");
 await page.goto("/admin/login");await page.getByLabel(/^Email/).fill(email);await page.getByLabel(/^Password/).fill(password);await page.getByRole("button",{name:"Sign in",exact:true}).click();await expect(page).toHaveURL(/\/admin$/);await page.getByRole("link",{name:"Homepage Manager",exact:true}).click();
 await pin(page,"PLATFORM",platformId,prefix+" first",1);await page.locator('input[type="file"]').setInputFiles({name:"feature.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4b8AAAAASUVORK5CYII=","base64")});await expect(page.getByRole("button",{name:"Replace",exact:true})).toBeVisible();await save(page,"Save feature");await expect(page.getByRole("heading",{name:prefix+" first",exact:true})).toBeVisible();
 await pin(page,"GUIDE",guideId,prefix+" second",2);await save(page,"Save feature");
 await pin(page,"CUSTOM","",prefix+" scheduled",3);await page.getByLabel("Start date and time",{exact:true}).fill("2099-01-01T12:00");await page.getByLabel("End date and time",{exact:true}).fill("2099-01-02T12:00");await save(page,"Save feature");
 await pin(page,"CUSTOM","",prefix+" draft",4,false);await save(page,"Save feature");
 const context=await browser.newContext();const viewer=await context.newPage();await viewer.goto("/");const featured=viewer.locator('[data-home-section="featured"]');await expect(featured.locator("h3")).toHaveText([prefix+" first",prefix+" second"]);await expect(featured.getByRole("link").first()).toHaveAttribute("href","/remote-work/"+prefix+"-platform");
 await expect(featured.locator("img")).toHaveAttribute("src",/\/api\/media\//);expect((await db.platform.findUniqueOrThrow({where:{id:platformId}})).name).toBe(prefix+" platform");await page.getByRole("button",{name:"Drag "+prefix+" second",exact:true}).dragTo(page.getByRole("heading",{name:prefix+" first",exact:true}));await save(page,"Save priority order");await viewer.reload();await expect(featured.locator("h3")).toHaveText([prefix+" second",prefix+" first"]);
 await page.locator('#featured-title').fill("Our current priorities");await page.getByLabel("Hero title",{exact:true}).fill("Find your next step");await page.locator('#featured-layout').selectOption("carousel");await page.getByRole("button",{name:"Move featured up",exact:true}).click();await page.getByRole("checkbox",{name:"Enable categories",exact:true}).uncheck();await save(page,"Publish homepage layout");await viewer.reload();await expect(viewer.locator('[data-home-section]').first()).toHaveAttribute("data-home-section","featured");await expect(viewer.getByRole("heading",{name:"Our current priorities",exact:true})).toBeVisible();await expect(viewer.locator('[data-home-section="categories"]')).toHaveCount(0);await expect(featured.getByRole("button",{name:"Next featured items"})).toBeVisible();await featured.getByRole("button",{name:"Next featured items"}).click();
 for(const width of [390,768,1440]){await viewer.setViewportSize({width,height:900});expect(await viewer.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await viewer.screenshot({path:info.outputPath(`homepage-${width}.png`)});}
 await page.locator("#featured-layout").selectOption("cards");await save(page,"Publish homepage layout");await viewer.reload();await expect(featured.getByRole("button",{name:"Next featured items"})).toHaveCount(0);await page.locator("#featured-layout").selectOption("hero");await save(page,"Publish homepage layout");await viewer.reload();await expect(featured.locator("article").first()).toHaveClass(/lg:col-span-3/);
 const preview=await page.context().newPage();await preview.goto("/admin/homepage/preview");await expect(preview.getByRole("heading",{name:prefix+" draft",exact:true})).toBeVisible();await expect(preview.getByRole("heading",{name:prefix+" scheduled",exact:true})).toBeVisible();await preview.close();
 const pins=page.getByRole("region",{name:"Homepage pins"});const first=pins.locator('div.rounded-lg').filter({has:page.getByRole("heading",{name:prefix+" first",exact:true})});await first.getByRole("button",{name:"Unpublish",exact:true}).click();await expect(first.getByRole("button",{name:"Publish",exact:true})).toBeVisible();await viewer.reload();await expect(featured.locator("h3")).toHaveText([prefix+" second"]);
 await db.guide.update({where:{id:guideId},data:{status:"UNPUBLISHED"}});await viewer.reload();await expect(featured.getByRole("heading",{name:prefix+" second",exact:true})).toHaveCount(0);expect(await featured.locator("article").count()).toBeGreaterThan(0);
 const scheduled=await db.homeFeature.findFirstOrThrow({where:{title:prefix+" scheduled"}});await db.homeFeature.update({where:{id:scheduled.id},data:{startsAt:new Date(Date.now()-5000),endsAt:new Date(Date.now()+60000)}});await viewer.reload();await expect(featured.locator("h3")).toHaveText([prefix+" scheduled"]);await db.homeFeature.update({where:{id:scheduled.id},data:{endsAt:new Date(Date.now()-1000)}});await viewer.reload();await expect(featured.getByRole("heading",{name:prefix+" scheduled",exact:true})).toHaveCount(0);
 await page.reload();const expired=pins.locator('div.rounded-lg').filter({has:page.getByRole("heading",{name:prefix+" scheduled",exact:true})});await expect(expired.getByText(/Expired/)).toBeVisible();page.once("dialog",d=>d.accept());await expired.getByRole("button",{name:"Unpin",exact:true}).click();await expect(page.getByRole("heading",{name:prefix+" scheduled",exact:true})).toHaveCount(0);
 expect(await db.auditLog.count({where:{adminId,action:{startsWith:"homepage."}}})).toBeGreaterThan(5);
 await context.close();
});
