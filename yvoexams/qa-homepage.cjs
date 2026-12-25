/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node QA script */
const { chromium } = require('playwright'); // run from the DocMarket root: node yvoexams/qa-homepage.cjs
const path = require('path');
const FILE = 'file:///' + path.join(__dirname, 'YvoExams_Homepage_V4_Enhanced.html').replace(/\\/g, '/');
const SHOTS = path.join(__dirname, 'qa-shots'); require('fs').mkdirSync(SHOTS, { recursive: true });
const results = []; const ok = (name, pass, info = '') => { results.push({ name, pass, info }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const orbitState = page => page.evaluate(() => {
  const v = document.querySelector('#heroVisual').getBoundingClientRect();
  const cx = v.left + v.width / 2, cy = v.top + v.height / 2;
  return [...document.querySelectorAll('.orbit-marker')].map(m => {
    const r = m.getBoundingClientRect(); const cs = getComputedStyle(m);
    const mx = new DOMMatrix(cs.transform);
    return { label: m.querySelector('b').textContent, x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy,
      ang: Math.atan2(r.top + r.height / 2 - cy, r.left + r.width / 2 - cx), op: +cs.opacity, rot: Math.abs(mx.b) + Math.abs(mx.c),
      box: { l: r.left, t: r.top, r: r.right, b: r.bottom } };
  });
});
const inter = (a, b) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const vp of [{ n: 'desktop', w: 1440, h: 900 }, { n: 'tablet', w: 820, h: 1180 }, { n: 'mobile', w: 390, h: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.n !== 'desktop' });
    const page = await ctx.newPage(); const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(FILE); await sleep(800);
    const P = s => `[${vp.n}] ${s}`;

    const s0 = await orbitState(page);
    ok(P('exactly six orbit markers'), s0.length === 6 && s0.every(m => m.op > 0.05), s0.map(m => m.label).join(', '));
    ok(P('labels upright (no rotation)'), s0.every(m => m.rot < 1e-6));
    await sleep(1200);
    const s1 = await orbitState(page);
    const dAng = s1.map((m, i) => { let d = m.ang - s0[i].ang; if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI; return d; });
    ok(P('orbit moves clockwise'), dAng.every(d => d > 0.01), dAng.map(d => d.toFixed(3)).join(' '));

    // overlaps sampled over time (markers vs markers, core, pass stamp) + horizontal overflow
    let worst = []; for (let k = 0; k < 12; k++) {
      const st = await orbitState(page);
      const extra = await page.evaluate(() => { const g = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width }; }; return { core: g('#heroGuaranteedBtn'), stamp: g('#passStamp') }; });
      const vis = st.filter(m => m.op > 0.5);
      for (let i = 0; i < vis.length; i++) { for (let j = i + 1; j < vis.length; j++) if (inter(vis[i].box, vis[j].box)) worst.push(`${vis[i].label}/${vis[j].label}`);
        { const c = extra.core, cx = (c.l + c.r) / 2, cy = (c.t + c.b) / 2, rad = c.w / 2, bx = vis[i].box;
          const nx = Math.max(bx.l, Math.min(cx, bx.r)), ny = Math.max(bx.t, Math.min(cy, bx.b));
          if (Math.hypot(nx - cx, ny - cy) < rad) worst.push(`${vis[i].label}/core`); }
        if (extra.stamp.w > 0 && inter(vis[i].box, extra.stamp)) worst.push(`${vis[i].label}/stamp`); }
      await sleep(700);
    }
    ok(P('no marker overlaps (12 samples)'), worst.length === 0, [...new Set(worst)].join(', '));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(P('no horizontal overflow'), overflow <= 0, `excess ${overflow}px`);
    await page.screenshot({ path: `${SHOTS}/${vp.n}-hero.png` });

    // core stays fixed
    const c1 = await page.locator('#heroGuaranteedBtn').boundingBox(); await sleep(600); const c2 = await page.locator('#heroGuaranteedBtn').boundingBox();
    ok(P('central Guaranteed Pass button fixed'), Math.abs(c1.x - c2.x) < 0.5 && Math.abs(c1.y - c2.y) < 0.5);

    if (vp.n === 'desktop') {
      // hover pause
      const m0 = page.locator('.orbit-marker').nth(0);
      await page.mouse.move(0, 0); const bb = await m0.boundingBox(); await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await sleep(500); const h1 = await orbitState(page); await sleep(800); const h2 = await orbitState(page);
      ok(P('hover pauses the orbit'), h1.every((m, i) => Math.hypot(m.x - h2[i].x, m.y - h2[i].y) < 0.5));
      await page.mouse.move(5, 5); await sleep(1500); const h3 = await orbitState(page);
      ok(P('orbit resumes after hover'), h3.some((m, i) => Math.hypot(m.x - h2[i].x, m.y - h2[i].y) > 2));
      // swap: wait long enough for a slot to pass the swap point
      const before = new Set((await orbitState(page)).map(m => m.label)); let changed = false, uniq = true;
      for (let k = 0; k < 14 && !changed; k++) { await sleep(1000); const now = (await orbitState(page)).map(m => m.label); uniq = uniq && new Set(now).size === 6; changed = now.some(l => !before.has(l)); }
      ok(P('disciplines cycle (conveyor), always 6 unique'), changed && uniq);
    }

    // click / tap select
    const target = page.locator('.orbit-marker').nth(1);
    const label = await target.locator('b').textContent();
    if (vp.n === 'desktop') { await target.hover({ force: true }); await sleep(400); await target.click(); } else { await target.tap({ force: true }); }
    await sleep(500);
    const sel1 = await orbitState(page); await sleep(800); const sel2 = await orbitState(page);
    const selInfo = await page.evaluate(() => ({ pressed: document.querySelectorAll('.orbit-marker[aria-pressed="true"]').length, panel: !document.querySelector('#orbitSelection').hidden, stamp: document.querySelector('#passStamp').hidden, text: document.querySelector('#orbitSelection').textContent }));
    ok(P('click selects + pauses'), selInfo.pressed === 1 && selInfo.panel && selInfo.stamp && selInfo.text.includes(label) && sel1.every((m, i) => Math.hypot(m.x - sel2[i].x, m.y - sel2[i].y) < 0.5), label);
    if (vp.n === 'desktop') { await page.screenshot({ path: `${SHOTS}/${vp.n}-selected.png` }); await page.mouse.move(5, 5); }
    await page.locator('#orbitResume').click(); await sleep(1500);
    const r1 = await orbitState(page);
    ok(P('dismiss resumes smoothly'), r1.some((m, i) => Math.hypot(m.x - sel2[i].x, m.y - sel2[i].y) > 1) && await page.locator('#orbitSelection').isHidden());

    // Guaranteed Pass float → section, price visible
    await page.locator('#gpFloat').click(); await sleep(2200);
    const gp = await page.evaluate(() => { const r = document.querySelector('#guaranteed-pass').getBoundingClientRect(); return { top: r.top, focus: document.activeElement.id, txt: document.querySelector('#guaranteed-pass').innerText }; });
    ok(P('floating Guaranteed Pass → programme section with pricing'), gp.top < 120 && gp.focus === 'gpTitle' && /\$400/.test(gp.txt) && /\$200/.test(gp.txt) && gp.txt.includes('LET AN EXPERT HANDLE YOUR HASSLE.'), `top ${Math.round(gp.top)} focus ${gp.focus}`);
    await page.screenshot({ path: `${SHOTS}/${vp.n}-programme.png` });

    // enquiry flow
    await page.locator('#guaranteed-pass .programme-card [data-enquire]').click(); await sleep(300);
    ok(P('Talk to an Expert opens enquiry with price'), await page.locator('#enquiryModal.show').count() === 1 && await page.locator('#enquiryPrice').isVisible());
    await page.locator('#enquiryForm button[type=submit]').click(); await sleep(200);
    const errs = await page.locator('#enquiryForm [aria-invalid="true"]').count();
    ok(P('empty submit shows validation errors'), errs >= 4 && await page.locator('#eqErrorSummary').isVisible(), `${errs} invalid`);
    await page.fill('#eqName', 'Test Student'); await page.fill('#eqEmail', 'test@example.com'); await page.fill('#eqExam', 'NCLEX-RN');
    await page.selectOption('#eqMethod', 'whatsapp');
    ok(P('phone field appears for WhatsApp'), await page.locator('#eqPhone').isVisible());
    await page.fill('#eqPhone', '+1 555 000 0000'); await page.check('#eqConsent');
    if (vp.n === 'mobile') await page.screenshot({ path: `${SHOTS}/${vp.n}-enquiry.png` });
    await page.locator('#enquiryForm button[type=submit]').click(); await sleep(200);
    ok(P('valid submit shows honest prototype success'), await page.locator('#enquirySuccess').isVisible() && /not<\/b> been sent/.test(await page.locator('#enquirySuccess').innerHTML()));
    await page.keyboard.press('Escape'); await sleep(200);
    ok(P('Escape closes dialog'), await page.locator('#enquiryModal.show').count() === 0);

    // catalogue + detail CTA
    await page.locator('#categoryGrid .category').nth(5).click(); await sleep(500);
    const cat = await page.evaluate(() => [...document.querySelectorAll('#examGrid .exam .field')].map(e => e.textContent));
    ok(P('category filter works (9 categories)'), (await page.locator('#categoryGrid .category').count()) === 9 && cat.length > 0 && cat.every(f => f === 'Information Technology'), `${cat.length} IT exams`);
    await page.locator('#examGrid .exam').first().click(); await sleep(500);
    await page.locator('#examDetail .programme-card [data-enquire]').click(); await sleep(200);
    ok(P('exam detail Talk to an Expert prefills exam'), (await page.inputValue('#eqExam')).length > 0, await page.inputValue('#eqExam'));
    await page.keyboard.press('Escape');

    // structure
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map(e => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    ok(P('no duplicate IDs'), dup.length === 0, dup.join(','));
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.querySelector(h)));
    ok(P('internal anchors resolve'), links.length === 0, links.join(','));
    const clones = await page.evaluate(() => [...document.querySelectorAll('.marquee')].every(m => m.querySelectorAll('.is-clone[aria-hidden="true"]').length > 0));
    ok(P('marquees duplicated with aria-hidden clones'), clones);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await sleep(300);
    await page.screenshot({ path: `${SHOTS}/${vp.n}-full.png`, fullPage: true });
    ok(P('no console / page errors'), errors.length === 0, errors.join(' | '));
    await ctx.close();
  }

  // reduced motion
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); await page.goto(FILE); await sleep(600);
  const a = await orbitState(page); await sleep(1500); const b = await orbitState(page);
  ok('[reduced-motion] orbit static, six visible', a.length === 6 && a.every((m, i) => Math.hypot(m.x - b[i].x, m.y - b[i].y) < 0.5) && a.every(m => m.op > 0.95));
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('.marquee-track')).animationName);
  ok('[reduced-motion] marquee animation disabled', anim === 'none', anim);
  await page.locator('.orbit-marker').nth(0).click(); await sleep(200);
  ok('[reduced-motion] selection still works', await page.locator('#orbitSelection').isVisible());
  await page.screenshot({ path: `${SHOTS}/reduced-hero.png` });
  await ctx.close(); await browser.close();
  const failed = results.filter(r => !r.pass); console.log(`\n${results.length - failed.length}/${results.length} passed`);
})().catch(e => { console.error(e); process.exit(1); });
