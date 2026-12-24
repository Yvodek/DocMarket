import { test } from "node:test";
import assert from "node:assert/strict";
import { banks } from "../src/lib/yvoexams/learning/index.js";
import { isCorrect } from "../src/lib/yvoexams/learning/types.js";
import { buildSession, topicStats, weakTopics, studyPlan, readProgress, addAttempt, grade, type Attempt } from "../src/lib/yvoexams/learning/engine.js";
import { guides, isIndexable } from "../src/lib/yvoexams/guides.js";
import { exams } from "../src/lib/yvoexams/catalogue.js";

const all = Object.values(banks);

test("every bank belongs to a catalogue exam and has a guide", () => {
  for (const b of all) {
    assert.ok(exams.some((e) => e.slug === b.examSlug), `${b.examSlug} not in catalogue`);
    assert.ok(guides[b.examSlug], `${b.examSlug} has no guide`);
  }
});

test("question bank integrity: ids, topics, answers and rationales", () => {
  const ids = new Set<string>();
  for (const b of all) {
    const topicIds = new Set(b.topics.map((t) => t.id));
    const shares = b.topics.reduce((n, t) => n + t.share, 0);
    assert.ok(Math.abs(shares - 1) < 0.011, `${b.examSlug} topic shares sum to ${shares}`);
    for (const q of b.questions) {
      assert.ok(!ids.has(q.id), `duplicate id ${q.id}`); ids.add(q.id);
      assert.ok(topicIds.has(q.topic), `${q.id} unknown topic ${q.topic}`);
      assert.equal(q.source, "original");
      for (const f of ["stem", "explanation", "concept", "objective"] as const) assert.ok(q[f].trim().length > 10, `${q.id} ${f} too short`);
      if (q.kind === "numeric") {
        assert.ok(q.tolerance > 0 && Number.isFinite(q.answer), `${q.id} numeric answer/tolerance`);
        assert.ok(q.steps?.length, `${q.id} numeric questions need worked steps`);
      } else {
        const cids = q.choices.map((c) => c.id);
        assert.equal(new Set(cids).size, cids.length, `${q.id} duplicate choice ids`);
        assert.ok(q.choices.length >= (b.minChoices ?? 4), `${q.id} needs at least ${b.minChoices ?? 4} options`);
        for (const c of q.choices) assert.ok(c.why.trim().length > 10, `${q.id}/${c.id} missing rationale`);
        const ans = q.kind === "single" ? [q.answer] : q.answer;
        for (const a of ans) assert.ok(cids.includes(a), `${q.id} answer ${a} not an option`);
        if (q.kind === "multi") assert.ok(ans.length >= 2 && ans.length < cids.length, `${q.id} multi needs 2..n-1 answers`);
        // Rationales must agree with the key.
        for (const c of q.choices) if (ans.includes(c.id)) assert.match(c.why, /^Correct\b/, `${q.id}/${c.id} keyed correct but rationale doesn't say so`);
        for (const c of q.choices) if (!ans.includes(c.id)) assert.doesNotMatch(c.why, /^Correct\b/, `${q.id}/${c.id} rationale says correct but isn't keyed`);
      }
    }
    for (const t of b.topics) assert.ok(b.questions.some((q) => q.topic === t.id), `${b.examSlug} topic ${t.id} has no questions`);
  }
});

test("scoring: single, multi (all-or-nothing) and numeric tolerance", () => {
  const b = banks["nclex-rn"];
  const single = b.questions.find((q) => q.kind === "single")!;
  const multi = b.questions.find((q) => q.kind === "multi")!;
  const num = b.questions.find((q) => q.kind === "numeric")!;
  if (single.kind !== "single" || multi.kind !== "multi" || num.kind !== "numeric") throw Error("fixture");
  assert.equal(isCorrect(single, single.answer), true);
  assert.equal(isCorrect(single, "zz"), false);
  assert.equal(isCorrect(single, null), false);
  assert.equal(isCorrect(multi, [...multi.answer].reverse()), true);
  assert.equal(isCorrect(multi, multi.answer.slice(1)), false);
  assert.equal(isCorrect(num, num.answer + num.tolerance / 2), true);
  assert.equal(isCorrect(num, num.answer + num.tolerance * 3), false);
  assert.equal(isCorrect(num, Number.NaN), false);
});

test("diagnostic covers every topic first; custom filters apply", () => {
  for (const b of all) {
    const s = buildSession(b, { mode: "diagnostic", count: b.topics.length }, 42);
    assert.deepEqual(new Set(s.map((q) => q.topic)), new Set(b.topics.map((t) => t.id)));
  }
  const b = banks["fe-exam"];
  const s = buildSession(b, { mode: "custom", topics: ["fluids"], count: 99 }, 1);
  assert.ok(s.length > 0 && s.every((q) => q.topic === "fluids"));
  assert.equal(buildSession(b, { mode: "tutor", count: 5 }, 7).length, 5);
});

test("weak topics, study plan and progress storage", () => {
  const b = banks["comptia-security-plus"];
  const qs = buildSession(b, { mode: "diagnostic" }, 3);
  const answers = grade(qs, Object.fromEntries(qs.map((q) => [q.id, q.topic === "ops" ? null : q.kind === "numeric" ? q.answer : q.answer])), {});
  const attempt: Attempt = { at: "2026-12-24T00:00:00Z", mode: "diagnostic", total: qs.length, correct: answers.filter((a) => a.correct).length, seconds: 60, answers };
  const stats = topicStats(b, [attempt]);
  assert.equal(weakTopics(stats)[0], "ops");
  const plan = studyPlan(stats, new Date("2027-01-01"), new Date("2027-02-26"), 10);
  assert.equal(plan.length, 8);
  assert.deepEqual(plan.at(-1)!.focus, ["Final review"]);
  // A partial extra day must not add a week (6 weeks + 5 hours -> 6 weeks).
  assert.equal(studyPlan(stats, new Date("2027-01-01T07:00:00Z"), new Date("2027-02-12T12:00:00Z"), 10).length, 6);
  assert.ok(plan.slice(0, -1).every((w) => w.tasks.length > 0));
  assert.deepEqual(studyPlan(stats, new Date("2027-01-01"), new Date("2026-12-01"), 10), []);
  assert.deepEqual(readProgress("{not json"), { exams: {} });
  let p = readProgress(null);
  for (let n = 0; n < 60; n++) p = addAttempt(p, b.examSlug, attempt);
  assert.equal(p.exams[b.examSlug].attempts.length, 50);
});

test("guides cite official https sources and stay unindexed until expert review", () => {
  for (const [slug, g] of Object.entries(guides)) {
    assert.ok(g.sources.length && g.sources.every((s) => s.url.startsWith("https://")), slug);
    assert.match(g.verifiedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(isIndexable({ slug }), Boolean(g.reviewedBy && g.lastReviewed));
  }
});
