import { test, expect, type Page } from "@playwright/test";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
}

test("NCLEX-RN guide shows verified facts, blueprint, sources and is indexable once reviewed", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/exams/nclex-rn");
  await expect(page.locator("h1")).toContainText("NCLEX-RN");
  await expect(page.locator("#format")).toContainText("Minimum 85, maximum 150");
  await expect(page.locator("#blueprint")).toContainText("Management of Care");
  await expect(page.locator("#blueprint tbody tr")).toHaveCount(8);
  await expect(page.locator(".changes")).toContainText("February 1, 2027");
  await expect(page.locator("#sources a[href^='https://www.nclex.com/']").first()).toBeVisible();
  await expect(page.locator("#sources")).toContainText("Reviewed by");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThanOrEqual(2); // breadcrumb + FAQ
  await page.locator(".toc a[href='#scoring']").click();
  await expect(page.locator("#scoring")).toBeInViewport();
  // Every catalogue exam now has a guide, so the "guide in preparation" placeholder is no longer reachable.
  expect(errors).toEqual([]);
});

test("tutor mode: feedback with every option explained, results, saved progress", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/exams/nclex-rn");
  await page.getByRole("link", { name: /Start free practice/ }).click();
  await expect(page).toHaveURL(/\/exams\/nclex-rn\/practice$/);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await page.getByRole("button", { name: /Start tutor mode/ }).click();
  const check = page.getByRole("button", { name: "Check answer" });
  await expect(check).toBeDisabled();
  for (let n = 0; n < 10; n++) {
    const numeric = page.locator(".numeric input");
    if (await numeric.count()) await numeric.fill("0.7");
    else await page.locator(".choices .choice").first().click();
    await check.click();
    await expect(page.locator(".feedback")).toBeVisible();
    await expect(page.locator(".feedback .learn-meta")).toContainText("Learning objective");
    if (!(await numeric.count())) expect(await page.locator(".why-list li").count()).toBeGreaterThanOrEqual(4);
    const finish = page.getByRole("button", { name: "Finish and see results" });
    if (await finish.count()) { await finish.click(); break; }
    await page.getByRole("button", { name: "Next →" }).click();
  }
  await expect(page.locator(".results h2")).toContainText(/You scored \d+%/);
  await expect(page.locator(".results")).toContainText("not a prediction");
  await expect(page.locator(".review-item")).toHaveCount(10);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("yvo:progress:v1") || "{}"));
  expect(stored.exams["nclex-rn"].attempts).toHaveLength(1);
  expect(stored.exams["nclex-rn"].attempts[0].total).toBe(10);
  // Weak-area practice becomes available after an attempt.
  await page.getByRole("button", { name: "New session" }).click();
  await expect(page.getByText("Weak areas")).toBeVisible();
  expect(errors).toEqual([]);
});

test("timed mode with navigator and flagging; FE numeric answers", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/exams/fe-exam/practice");
  await page.getByText("Custom set").click();
  await page.getByLabel("Fluid Mechanics").check();
  await page.getByLabel("Statics").check();
  await expect(page.getByText(/3 questions match/)).toBeVisible();
  await page.getByRole("button", { name: /Start custom set/ }).click();
  await expect(page.locator(".q-nav button")).toHaveCount(3);
  // Answer each with the right value where it's numeric.
  for (let n = 0; n < 3; n++) {
    const stem = await page.locator("h2.q-stem").innerText();
    const numeric = page.locator(".numeric input");
    if (await numeric.count()) await numeric.fill(stem.includes("depth of 10 m") ? "98.1" : "8");
    else await page.getByText("8 m/s", { exact: true }).click();
    if (n < 2) await page.getByRole("button", { name: "Next →" }).click();
  }
  await page.getByRole("button", { name: "Finish and see results" }).click();
  await expect(page.locator(".results h2")).toHaveText("You scored 100%");

  await page.getByRole("button", { name: "New session" }).click();
  await page.getByText("Timed practice").click();
  await page.getByRole("button", { name: /Start timed practice/ }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  const before = await page.getByRole("timer").innerText();
  await page.waitForTimeout(2200);
  expect(await page.getByRole("timer").innerText()).not.toBe(before);
  await page.getByRole("button", { name: /Flag/ }).click();
  await expect(page.locator(".q-nav button").first()).toHaveClass(/flagged/);
  await page.locator(".q-nav button").nth(3).click();
  await expect(page.locator(".run-meta")).toContainText("Question 4 of 10");
  await page.getByRole("button", { name: "End session" }).click();
  await expect(page.locator(".results")).toBeVisible();
  expect(errors).toEqual([]);
});

test("dashboard: progress, weak topics and a study plan from the exam date", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/exams/comptia-security-plus/practice");
  await page.getByText("Diagnostic", { exact: true }).click();
  await page.getByRole("button", { name: /Start diagnostic/ }).click();
  await page.getByRole("button", { name: "End session" }).click();
  await page.getByRole("link", { name: "My progress" }).first().click();
  await expect(page).toHaveURL(/\/exams\/dashboard$/);
  const card = page.locator(".dash-exam");
  await expect(card).toHaveCount(1);
  await expect(card).toContainText("CompTIA Security+");
  await expect(card.locator(".blueprint").first()).toContainText("Security Operations");
  await expect(card).toContainText("Focus next:");
  const d = new Date(Date.now() + 42 * 86_400_000).toISOString().slice(0, 10);
  await card.getByLabel("Exam date").fill(d);
  await expect(card.locator(".timeline.plan li")).toHaveCount(6);
  await expect(card.locator(".timeline.plan li").last()).toContainText("full timed practice set");
  await page.reload();
  await expect(page.locator(".dash-exam .timeline.plan li")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("homepage sample question and practice links", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/exams");
  const sample = page.locator(".sample-q");
  await sample.locator(".choice").nth(1).click();
  await sample.getByRole("button", { name: "Check answer" }).click();
  await expect(sample.locator(".feedback")).toContainText("Correct");
  await expect(sample.getByRole("link", { name: "Keep practising →" })).toHaveAttribute("href", "/exams/nclex-rn/practice");
  // Every practice link is in the page (78 banks), 12 shown until "Show all".
  const rows = page.locator("#practice .pp-list a");
  await expect(rows).toHaveCount(78);
  await expect(page.locator("#practice .pp-list li:not([hidden])")).toHaveCount(12);
  await page.locator("#practice").getByRole("button", { name: "Show all 78 exams" }).click();
  await expect(page.locator("#practice .pp-list li:not([hidden])")).toHaveCount(78);
  await page.getByRole("group", { name: "Filter by field" }).getByRole("button", { name: /Law/ }).click();
  await expect(page.locator("#practice .pp-list li:not([hidden])")).toHaveCount(3);
  await page.getByLabel("Search practice exams").fill("lsat");
  await expect(page.locator("#practice .pp-list li:not([hidden]) a")).toHaveAttribute("href", "/exams/lsat/practice");
  await expect(page.locator("#practice .practice-progress")).toHaveAttribute("href", "/exams/dashboard");
  expect(errors).toEqual([]);
});

test("school names are shown with a clear non-affiliation notice", async ({ page }) => {
  await page.goto("/exams");
  const strip = page.locator(".trusted");
  await expect(strip.locator("h2")).toHaveText("We work with students from schools such as");
  await expect(strip.locator(".school-chip", { hasText: "University of Toronto" }).first()).toBeVisible();
  await expect(strip.locator("img")).toHaveCount(0); // names only, no logos
  await expect(page.locator("#institutionsNotice")).toContainText("not affiliated with, endorsed by or partnered with");
  await expect(page.locator("#institutionsNotice")).toBeVisible();
});

for (const [slug, fact, topic] of [
  ["nclex-pn", "Minimum 85, maximum 150", "Coordinated Care"],
  ["ati-teas", "209 minutes", "Human anatomy and physiology"],
  ["comptia-a-plus", "Core 1: 675; Core 2: 700", "Core 2 · Security"],
  ["azure-fundamentals", "45 minutes", "Describe Azure management and governance"],
  ["aws-solutions-architect", "720 (scaled score of 100–1,000)", "Design Cost-Optimized Architectures"],
  ["gre", "About 1 hour and 58 minutes", "Quantitative Comparison"],
  ["cisco-ccna", "v2.0: first date to test February 3, 2027", "Automation and Programmability"],
  ["toefl-ibt", "1–6 in half-point steps", "Build a Sentence"],
  ["ielts-academic", "2 hours and 45 minutes", "True/False/Not Given"],
  ["sat", "54 questions, 64 minutes", "Advanced Math"],
  ["act", "50 questions, 35 minutes (required)", "Science · 40 questions, 40 minutes"],
  ["lsat", "120–180", "Logical Reasoning (2 sections)"],
  ["naplex", "225, in a computerised fixed form", "Person-Centered Assessment and Treatment Planning"],
  ["pance", "200–800; passing standard 350", "Formulating Most Likely Diagnosis"],
  ["pte-academic", "10–90 overall", "Reorder Paragraph"],
  ["cfa", "180 multiple-choice questions", "Portfolio Construction"],
  ["cpa", "75 in each section", "Information Systems and Controls"],
  ["npte", "225: five sections of 45", "Neuromuscular and Nervous Systems"],
  ["oet", "0–500 for each sub-test", "profession-specific role-plays"],
  ["frm", "100 multiple-choice questions, 4 hours", "Operational Risk and Resilience"],
  ["cma", "100 multiple-choice questions (3 hours) and 2 essays", "Business Decision Analysis"],
  ["mpje", "120 selected-response questions, delivered adaptively", "Regulatory Authority and Legal Obligations"],
  ["nbdhe", "350 multiple-choice: 200 discipline-based and 150 case-based", "Research Principles and Community Health"],
  ["inbde", "500 multiple-choice: 300 standalone and 200 in patient cases", "Oral Health Management"],
  ["nbcot", "three- and four-option multiple-choice and six-option multi-select", "Select and Manage Interventions"],
  ["arrt-certification", "200 scored plus 30 unscored pilot questions", "radiation physics and radiobiology"],
  ["cbap", "120 case-study and scenario-based multiple-choice questions", "Requirements Analysis and Design Definition"],
  ["mccqe-part-1", "230 multiple-choice, in two sections of 115", "Physician Activities: Assessment/Diagnosis"],
  ["amc-mcq", "150 multiple-choice, one correct answer from five options", "Population Health and Ethics"],
  ["fnp-certification", "150 multiple-choice (135 scored, 15 unscored pretest)", "Assess (43 items)"],
  ["shrm-cp", "134: 80 knowledge items and 54 situational judgement items", "Behavioural competency clusters"],
  ["us-bar-exam", "Three 3-hour sections over one and a half days", "Integrated question sets"],
  ["nmc-cbt", "115: Part A numeracy (15) and Part B clinical (100)", "Part A: Numeracy"],
  ["ap-exams", "60 multiple-choice (50%) and 6 free-response (50%)", "Unit 7: Natural Selection"],
  ["cpnre", "160–170 four-option multiple-choice questions", "Foundations of practice (25 competencies)"],
  ["acca", "36 months' relevant experience and 9 performance objectives", "Strategic Professional: SBL and SBR"],
  ["six-sigma-green-belt", "110 multiple-choice (100 scored, 10 unscored)", "VI. Control phase"],
  ["a-levels", "Three 2-hour papers, 100 marks each", "Paper 2: Paper 1 content plus vectors and mechanics"],
  ["nclex-ngn-case-studies", "3 per exam, 6 items each (18 items)", "Prioritize hypotheses"],
  ["rex-pn", "90–150, of which 30 are unscored pretest items", "Pharmacological and Parenteral Therapies"],
  ["usmle", "Step 1, Step 2 CK and Step 3", "Step 3: knowledge for unsupervised practice"],
  ["usmle-step-1", "Up to 280 multiple-choice questions", "Disciplines: pathology, physiology"],
  ["usmle-step-2-ck", "Up to 318 multiple-choice questions", "Physician tasks: diagnosis, management"],
  ["usmle-step-3", "Two days: Foundations of Independent Practice and Advanced Clinical Medicine", "Computer-based case simulations"],
  ["gmat", "64 questions in 2 hours 15 minutes", "Data Insights: data sufficiency"],
  ["cissp", "700 out of 1,000", "Identity and Access Management (IAM)"],
  ["pmp", "People, Process, Business Environment", "Business Environment: delivering value"],
  ["prince2-foundation", "36 out of 60 (60%)", "7 practices: business case"],
  ["plab", "180 single-best-answer questions in 3 hours", "PLAB 2: OSCE"],
  ["sqe", "FLK1 and FLK2: 180 single-best-answer questions each", "SQE2: client interview"],
  ["pe-exam", "80 questions, computer-based", "Depth module (choose one)"],
  ["ib-diploma", "1–7 per subject plus up to 3 core points: maximum 45", "Creativity, activity, service (CAS)"],
  ["hesi-a2", "Set by each school", "Unscored: learning style and personality profile"],
  ["hesi-exit-exam", "850 acceptable; 900 recommended", "Clinical judgment, including NGN-style items"],
  ["ascp-boc", "100 questions, computer-adaptive", "Laboratory operations"],
  ["mcat", "472 to 528", "Critical Analysis and Reasoning Skills"],
  ["duolingo-english-test", "10 to 160", "Speaking"],
  ["comptia-network-plus", "720 on a scale of 100 to 900", "Network troubleshooting"],
  ["ptce", "1,400", "Order Entry and Processing"],
  ["ged", "100 to 200; 145 to pass", "Social Studies"],
  ["praxis-core", "56 selected-response questions, 85 minutes", "Mathematics"],
  ["ccrn-adult", "150 multiple-choice (125 scored, 25 unscored)", "Multisystem"],
  ["celpip-general", "1 to 12, matching CLB levels", "Speaking"],
  ["dat", "1 to 30", "Perceptual Ability"],
  ["cen", "PSI test centres or live remote proctoring", "Professional issues"],
  ["cisa", "Scaled 200 to 800; 450 to pass", "Protection of information assets"],
  ["series-7", "3 hours 45 minutes", "Opens accounts"],
  ["cpc", "Approved CPT, ICD-10-CM and HCPCS Level II code books", "HCPCS Level II codes"],
  ["cna", "Written (or oral) knowledge test and a skills evaluation", "Psychosocial care"],
  ["nce", "200 multiple-choice (160 scored, 40 unscored)", "Treatment planning"],
  ["aswb", "122 multiple-choice (110 scored, 12 unscored)", "Advanced Generalist"],
  ["cfp", "170 multiple-choice", "Risk management and insurance planning"],
  ["enrolled-agent", "100 multiple-choice (85 scored, 15 unscored)", "Part 2: Businesses"],
  ["c1-advanced", "180–199 on the Cambridge English Scale", "Reading and Use of English"],
  ["aws-cloud-practitioner", "700 on a scale of 100 to 1,000", "Security and compliance"],
] as const) {
  test(`new guide ${slug}: facts, blueprint, reviewed and indexable, working practice`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`/exams/${slug}`);
    await expect(page.locator("#format")).toContainText(fact);
    await expect(page.locator("#blueprint")).toContainText(topic);
    // Guide pages carry no verification labels; reviewed guides credit the reviewers.
    await expect(page.locator("#sources")).toContainText("Reviewed by");
    await expect(page.locator("#sources")).not.toContainText(/Awaiting review|Facts checked|could not be checked|Compiled on/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await page.getByRole("link", { name: /Start free practice/ }).click();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await page.getByRole("button", { name: /Start tutor mode/ }).click();
    const numeric = page.locator(".numeric input");
    if (await numeric.count()) await numeric.fill("1");
    else await page.locator(".choices .choice").first().click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.locator(".feedback .learn-meta")).toContainText("Learning objective");
    expect(errors).toEqual([]);
  });
}
