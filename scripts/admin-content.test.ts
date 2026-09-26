import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionSchema, guideCategorySchema, guideSchema } from "../src/lib/admin/content-schema.js";
import { sectionSlugProblem } from "../src/lib/admin/section-slug.js";

test("unchecked category visibility controls stay off", () => {
  const section = sectionSchema.parse({ name: "Scholarships" });
  assert.equal(section.isActive, false);
  assert.equal(section.showInMegaMenu, false);
  const active = sectionSchema.parse({ name: "Scholarships", isActive: "on", showInMegaMenu: "on" });
  assert.equal(active.isActive, true);
  assert.equal(active.showInMegaMenu, true);
  assert.equal(guideCategorySchema.parse({ name: "Deadlines" }).isActive, false);
});

test("custom categories cannot shadow application routes", () => {
  for (const route of ["admin", "api", "search", "classes", "resources", "my-bookings"]) {
    assert.ok(sectionSlugProblem(route));
  }
  assert.ok(sectionSlugProblem("../admin"));
  assert.ok(sectionSlugProblem("bad--slug"));
  assert.equal(sectionSlugProblem("scholarships-and-grants"), null);
});

test("FAQ input validates questions and answers instead of silently losing them", () => {
  const guide = { title: "Example guide", sectionId: "section", content: "A useful example guide with enough content to save." };
  const faq = [{ q: "Where do I start?", a: "Visit the official website." }];
  assert.deepEqual(guideSchema.parse({ ...guide, faq: JSON.stringify(faq) }).faq, faq);
  assert.equal(guideSchema.safeParse({ ...guide, faq: "invalid" }).success, false);
  assert.equal(guideSchema.safeParse({ ...guide, faq: '[{"q":"","a":"Answer"}]' }).success, false);
});
