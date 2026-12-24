// YvoExams (/exams) browser checks: orbit behaviour, programme + enquiry flow,
// catalogue -> exam pages, SEO flags, CSS scoping and layout at three sizes.
// No database needed. Run: npx playwright test tests/yvoexams.spec.ts
import { test, expect, type Page } from "@playwright/test";

type Box = { l: number; t: number; r: number; b: number };
type Marker = { label: string; x: number; y: number; ang: number; op: number; rot: number; box: Box };

const MARKERS = ".orbit-markers .orbit-marker";

function orbitState(page: Page): Promise<Marker[]> {
  return page.evaluate((sel) => {
    const v = document.querySelector(".hero-visual")!.getBoundingClientRect();
    const cx = v.left + v.width / 2, cy = v.top + v.height / 2;
    return [...document.querySelectorAll<HTMLElement>(sel)].map((m) => {
      const r = m.getBoundingClientRect(), cs = getComputedStyle(m), mx = new DOMMatrix(cs.transform);
      const x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
      return { label: m.querySelector("b")!.textContent!, x, y, ang: Math.atan2(y, x), op: +cs.opacity, rot: Math.abs(mx.b) + Math.abs(mx.c), box: { l: r.left, t: r.top, r: r.right, b: r.bottom } };
    });
  }, MARKERS);
}
const moved = (a: Marker[], b: Marker[], min = 1) => a.some((m, i) => Math.hypot(m.x - b[i].x, m.y - b[i].y) > min);
const still = (a: Marker[], b: Marker[]) => a.every((m, i) => Math.hypot(m.x - b[i].x, m.y - b[i].y) < 0.5);
const hit = (a: Box, b: Box) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);

async function overlaps(page: Page, samples = 10) {
  const found = new Set<string>();
  for (let k = 0; k < samples; k++) {
    const st = (await orbitState(page)).filter((m) => m.op > 0.5);
    const { core, stamp } = await page.evaluate(() => {
      const g = (s: string) => { const r = document.querySelector(s)!.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width }; };
      return { core: g("#heroGuaranteedBtn"), stamp: g(".hero-visual-col > .pass-stamp") };
    });
    for (let i = 0; i < st.length; i++) {
      for (let j = i + 1; j < st.length; j++) if (hit(st[i].box, st[j].box)) found.add(`${st[i].label}/${st[j].label}`);
      const cx = (core.l + core.r) / 2, cy = (core.t + core.b) / 2, b = st[i].box;
      const nx = Math.max(b.l, Math.min(cx, b.r)), ny = Math.max(b.t, Math.min(cy, b.b));
      if (Math.hypot(nx - cx, ny - cy) < core.w / 2) found.add(`${st[i].label}/core`);
      if (stamp.w > 0 && hit(b, stamp)) found.add(`${st[i].label}/stamp`);
    }
    await page.waitForTimeout(600);
  }
  return [...found];
}

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
}

for (const vp of [{ name: "desktop", width: 1440, height: 900 }, { name: "tablet", width: 820, height: 1180 }, { name: "mobile", width: 390, height: 844 }]) {
  test.describe(`YvoExams ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.name !== "desktop" });

    test("hero orbit: six upright markers, clockwise, no overlaps, fixed core", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto("/exams");
      await page.waitForTimeout(800);
      const a = await orbitState(page);
      expect(a).toHaveLength(6);
      expect(a.every((m) => m.op > 0.05 && m.rot < 1e-6)).toBe(true);
      const core1 = await page.locator("#heroGuaranteedBtn").boundingBox();
      await page.waitForTimeout(1200);
      const b = await orbitState(page);
      const d = b.map((m, i) => { let x = m.ang - a[i].ang; if (x < -Math.PI) x += 2 * Math.PI; if (x > Math.PI) x -= 2 * Math.PI; return x; });
      expect(d.every((x) => x > 0.01), `angle deltas ${d.map((x) => x.toFixed(3))}`).toBe(true);
      expect(await page.locator("#heroGuaranteedBtn").boundingBox()).toEqual(core1);
      expect(await overlaps(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/yvoexams-${vp.name}-hero.png` });
      expect(errors).toEqual([]);
    });

    test("orbit selection pauses, dismiss resumes", async ({ page }) => {
      await page.goto("/exams");
      await page.waitForTimeout(600);
      const target = page.locator(MARKERS).nth(1);
      const label = await target.locator("b").textContent();
      if (vp.name === "desktop") { await target.hover({ force: true }); await page.waitForTimeout(400); await target.click(); }
      else await target.tap({ force: true });
      await page.waitForTimeout(500);
      const s1 = await orbitState(page); await page.waitForTimeout(800); const s2 = await orbitState(page);
      expect(still(s1, s2)).toBe(true);
      await expect(page.locator(`${MARKERS}[aria-pressed="true"]`)).toHaveCount(1);
      await expect(page.locator(".orbit-selection")).toContainText(label!);
      await expect(page.locator(".hero-visual-col > .pass-stamp")).toBeHidden();
      if (vp.name === "desktop") await page.mouse.move(5, 5);
      await page.getByRole("button", { name: "Clear selection and resume the orbit" }).click();
      await page.waitForTimeout(1500);
      expect(moved(s2, await orbitState(page))).toBe(true);
      await expect(page.locator(".orbit-selection")).toBeHidden();
    });

    test("Guaranteed Pass + Talk to an Expert enquiry", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto("/exams");
      // The button's click handler attaches on hydration; wait for scripts to finish loading first.
      await page.waitForLoadState("networkidle");
      await page.locator("#gpFloat").click();
      // Smooth scrolling over a long page can take longer on a busy machine, so poll rather than sleep.
      await expect.poll(() => page.evaluate(() => document.getElementById("guaranteed-pass")!.getBoundingClientRect().top), { timeout: 6000 }).toBeLessThan(120);
      expect(await page.evaluate(() => document.activeElement?.id)).toBe("gpTitle");
      await expect(page.locator("#guaranteed-pass")).toContainText("LET AN EXPERT HANDLE YOUR HASSLE.");
      await expect(page.locator("#guaranteed-pass .programme-price")).toHaveText("$400");
      await page.locator("#guaranteed-pass .programme-card [data-enquire]").click();
      await expect(page.locator("#enquiryModal.show")).toBeVisible();
      await expect(page.locator("#enquiryModal .checkout-summary")).toBeVisible();
      await expect(page.locator("#eqName")).toBeFocused();
      await page.getByRole("button", { name: "Talk to an Expert →" }).click();
      expect(await page.locator('#enquiryForm [aria-invalid="true"]').count()).toBeGreaterThanOrEqual(4);
      await expect(page.locator(".form-error-summary")).toBeVisible();
      await page.fill("#eqName", "Test Student");
      await page.fill("#eqEmail", "test@example.com");
      await page.fill("#eqExam", "NCLEX-RN");
      await page.selectOption("#eqMethod", "whatsapp");
      await expect(page.locator("#eqPhone")).toBeVisible();
      await page.fill("#eqPhone", "+1 555 000 0000");
      await page.check("#eqConsent");
      await page.getByRole("button", { name: "Talk to an Expert →" }).click();
      if (process.env.YVO_E2E_DB === "1") {
        // A database is available: the enquiry must really be saved.
        await expect(page.locator("#enquirySuccess")).toContainText("Your enquiry has been sent");
      } else {
        // No database: the user is told it failed and keeps what they typed.
        await expect(page.locator("#enquirySubmitError")).toContainText("couldn't send your enquiry");
        await expect(page.locator("#enquirySuccess")).toHaveCount(0);
        await expect(page.locator("#eqName")).toHaveValue("Test Student");
        await expect(page.getByRole("button", { name: "Talk to an Expert →" })).toBeEnabled();
      }
      await page.keyboard.press("Escape");
      await expect(page.locator("#enquiryModal.show")).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test("catalogue filter -> exam page (noindex until reviewed)", async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto("/exams");
      await expect(page.locator(".category-grid .category")).toHaveCount(9);
      await expect(page.locator(".exam-grid a.exam")).toHaveCount(58); // every exam page linked in the HTML
      await page.locator(".category-grid .category", { hasText: "Information Technology" }).click();
      await expect(page.locator(".exam-grid a.exam")).toHaveCount(6);
      await page.locator(".exam-grid a.exam", { hasText: "CompTIA A+" }).click();
      await expect(page).toHaveURL(/\/exams\/comptia-a-plus$/);
      await expect(page.locator("h1")).toHaveText("CompTIA A+ exam guide");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/exams\/comptia-a-plus$/);
      await expect(page.locator(".related-grid a.exam")).toHaveCount(5);
      await page.locator(".exam-hero [data-enquire]").first().click();
      await expect(page.locator("#eqExam")).toHaveValue("CompTIA A+");
      await page.keyboard.press("Escape");
      await page.locator(".float-actions #gpFloat").click();
      await expect(page).toHaveURL(/\/exams#guaranteed-pass$/);
      expect(errors).toEqual([]);
    });
  });
}

test("orbit: hover pauses and resumes; disciplines cycle with six unique on screen", async ({ page }) => {
  await page.goto("/exams");
  await page.waitForTimeout(600);
  const m = page.locator(MARKERS).first();
  const bb = (await m.boundingBox())!;
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.waitForTimeout(500);
  const h1 = await orbitState(page); await page.waitForTimeout(800); const h2 = await orbitState(page);
  expect(still(h1, h2)).toBe(true);
  await page.mouse.move(5, 5);
  await page.waitForTimeout(1500);
  expect(moved(h2, await orbitState(page), 2)).toBe(true);
  const before = new Set((await orbitState(page)).map((x) => x.label));
  let changed = false;
  for (let k = 0; k < 14 && !changed; k++) {
    await page.waitForTimeout(1000);
    const now = (await orbitState(page)).map((x) => x.label);
    expect(new Set(now).size).toBe(6);
    changed = now.some((l) => !before.has(l));
  }
  expect(changed).toBe(true);
});

test("reduced motion: static orbit, selection still works", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${process.env.PLAYWRIGHT_BASE_URL || "http://localhost:3000"}/exams`);
  await page.waitForTimeout(600);
  const a = await orbitState(page); await page.waitForTimeout(1500); const b = await orbitState(page);
  expect(a).toHaveLength(6);
  expect(still(a, b) && a.every((m) => m.op > 0.95)).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".marquee-track")!).animationName)).toBe("none");
  await page.locator(MARKERS).first().click();
  await expect(page.locator(".orbit-selection")).toBeVisible();
  await ctx.close();
});

test("unknown exam slug is a YvoExams 404 (no DocMarket fallthrough)", async ({ page }) => {
  const res = await page.goto("/exams/not-a-real-exam");
  expect(res?.status()).toBe(404);
  await expect(page.locator(".yvo h1")).toContainText("We couldn't find that exam.");
});

test("structure: unique ids, anchors resolve, styles stay scoped", async ({ page }) => {
  await page.goto("/exams");
  const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll("[id]")].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
  expect(dup).toEqual([]);
  const broken = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href^="/exams#"],a[href^="#"]')].map((a) => a.getAttribute("href")!.split("#")[1]).filter((id) => id && !document.getElementById(id)));
  expect(broken).toEqual([]);
  // An element outside .yvo must not pick up V4 rules (they would leak to other routes after client navigation).
  const leak = await page.evaluate(() => {
    const h = document.createElement("h1"); h.textContent = "x"; document.body.appendChild(h);
    const cs = getComputedStyle(h); const out = { letterSpacing: cs.letterSpacing, fontSize: cs.fontSize, bodyBg: getComputedStyle(document.body).backgroundColor };
    h.remove(); return out;
  });
  expect(leak.letterSpacing).not.toBe("-2.5px");
  expect(leak.fontSize).not.toMatch(/^(68|76)px$/);
  const robots = await page.locator('meta[name="robots"]').count();
  expect(robots).toBe(0); // the /exams landing page is indexable
});
