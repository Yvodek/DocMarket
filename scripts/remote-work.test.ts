import { test } from "node:test";
import assert from "node:assert/strict";
import { httpUrl, imageUrl, directoryCategorySchema, landingSchema, DEFAULT_LANDING, faqInput } from "../src/lib/remote-work-config.js";
import { renderMarkdown } from "../src/lib/markdown.js";
import { validateUpload } from "../src/lib/storage/validation.js";

test("public links reject executable URLs, credentials and protocol-relative URLs", () => {
  for (const url of ["javascript:alert(1)", "data:text/html,hello", "//evil.example", "https://user:password@example.com"]) assert.equal(httpUrl.safeParse(url).success, false);
  assert.equal(httpUrl.safeParse("https://example.com/apply").success, true);
  assert.equal(imageUrl.safeParse("/api/media/public/images/logo.png").success, true);
  assert.equal(imageUrl.safeParse("//evil.example/image.png").success, false);
});
test("categories default to unpublished and validate order and slugs", () => {
  const value = { name: "Example", slug: "example-category" };
  assert.equal(directoryCategorySchema.parse(value).isActive, false);
  assert.equal(directoryCategorySchema.safeParse({ ...value, slug: "../admin" }).success, false);
  assert.equal(directoryCategorySchema.safeParse({ ...value, displayOrder: "-1" }).success, false);
  assert.equal(directoryCategorySchema.parse({ ...value, displayOrder: "7", isActive: "on" }).displayOrder, 7);
});
test("CMS FAQ and landing links validate without executing markup", () => {
  assert.equal(faqInput.safeParse('[{"q":"Hello?"}]').success, false);
  assert.equal(landingSchema.safeParse({ ...DEFAULT_LANDING, ctaHref: "//evil.example" }).success, false);
  const html = renderMarkdown('<script>alert(1)</script>\n\n[bad](javascript:alert(1))');
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes('href="javascript:'));
});
test("media upload rejects scriptable SVG and mismatched image contents", () => {
  assert.equal(validateUpload("image", "logo.svg", Buffer.from("<svg onload='alert(1)'/>" )).ok, false);
  assert.equal(validateUpload("image", "logo.png", Buffer.from("<script>alert(1)</script>")).ok, false);
});

test("guide images escape descriptions and reject executable or credential-bearing sources", () => {
  const html = renderMarkdown('![A "quoted" description](/api/media/public/images/guide.png)');
  assert.ok(html.includes('alt="A &quot;quoted&quot; description"'));
  assert.ok(html.includes('loading="lazy"'));
  for (const src of ['javascript:alert(1)', '//evil.example/image.png', 'https://user:password@example.com/img.png', 'data:image/svg+xml,evil']) {
    assert.ok(!renderMarkdown(`![unsafe](${src})`).includes('<img'));
  }
});
