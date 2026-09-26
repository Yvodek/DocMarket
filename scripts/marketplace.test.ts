import { test } from "node:test";
import assert from "node:assert/strict";
import { marketplaceCategorySchema, nicheSchema, sellerSchema, marketplaceCategoryPath, marketplaceLandingSchema, MARKETPLACE_LANDING } from "../src/lib/marketplace-config.js";
import { directoryPlatformPath } from "../src/lib/directory-platform-path.js";

test("marketplace category types and publication defaults are validated", () => {
  const category = { name: "Test niche", slug: "test-niche", directoryType: "NICHE" };
  assert.equal(marketplaceCategorySchema.parse(category).isActive, false);
  assert.equal(marketplaceCategorySchema.safeParse({ ...category, directoryType: "INJECTED" }).success, false);
  assert.equal(marketplaceCategorySchema.safeParse({ ...category, displayOrder: -1 }).success, false);
});
test("seller registration links reject executable and credential-bearing URLs", () => {
  for (const sellerUrl of ["javascript:alert(1)", "//example.com", "https://user:secret@example.com"]) assert.equal(sellerSchema.safeParse({ sellerUrl }).success, false);
  const result = sellerSchema.parse({ sellerUrl: "https://example.com/sell", fees: "Check the current schedule." });
  assert.equal(result.sellerUrl, "https://example.com/sell");
  assert.equal(result.fees, "Check the current schedule.");
  assert.equal(sellerSchema.safeParse({ fees: "x".repeat(20001) }).success, false);
});
test("niche fields retain editorial detail with bounded input", () => {
  const details = nicheSchema.parse({ exampleProducts: "Original templates", demand: "Research pending", marginPotential: "No guarantee" });
  assert.equal(details.demand, "Research pending");
  assert.equal(details.marginPotential, "No guarantee");
  assert.equal(nicheSchema.safeParse({ demand: "x".repeat(10001) }).success, false);
});
test("dynamic marketplace URLs distinguish resources without hardcoded platform names", () => {
  for (const [directoryType, area] of [["PLATFORM", "categories"], ["NICHE", "niches"], ["ADVERTISING", "advertising"], ["RESEARCH", "research"]]) {
    assert.equal(marketplaceCategoryPath({ slug: "new-editorial-topic", directoryType }), `/marketplace/${area}/new-editorial-topic`);
  }
  assert.equal(marketplaceLandingSchema.safeParse(MARKETPLACE_LANDING).success, true);
  assert.equal(marketplaceLandingSchema.safeParse({ ...MARKETPLACE_LANDING, ctaHref: "//evil.example" }).success, false);
});
test("shared profiles link to a visible directory rather than a hidden source directory", () => {
  const platform = { slug: "shared-platform", section: { slug: "remote-work" }, categories: [{ section: { slug: "marketplace" } }] };
  assert.equal(directoryPlatformPath(platform), "/marketplace/shared-platform");
  assert.equal(directoryPlatformPath({ ...platform, categories: [...platform.categories, { section: { slug: "remote-work" } }] }), "/remote-work/shared-platform");
  assert.equal(directoryPlatformPath({ ...platform, categories: [] }), "/remote-work/shared-platform");
});
