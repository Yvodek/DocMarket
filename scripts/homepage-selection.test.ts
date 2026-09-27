import assert from "node:assert/strict";
import test from "node:test";
import { selectHomepageCards } from "../src/lib/homepage-selection";
import type { HomeBlock, HomeCard } from "../src/lib/homepage-config";

const block = (key: string, kind: HomeBlock["kind"], enabled = true): HomeBlock =>
  ({ key, kind, enabled, title: key, description: "", layout: "cards", limit: 2 });
const card = (id: string): HomeCard => ({ id, contentKey: `PLATFORM:${id}`, title: id,
  description: "", imageUrl: null, href: `/remote-work/${id}`, ctaText: "Explore", label: "Work" });

test("pins win over earlier automatic sections, including title/URL overrides", () => {
  const a = card("a"), b = card("b"), c = card("c");
  const result = selectHomepageCards([block("remote", "remote"), block("pins", "featured")],
    [{ blockKey: "pins", card: { ...a, id: "pin-id", title: "Custom title", href: "/custom" } }],
    { remote: [a, b, c] });
  assert.deepEqual(result[0].cards.map(c => c.id), ["b", "c"]);
  assert.equal(result[1].cards[0].id, "pin-id");
});
test("hidden sections and pins beyond the displayed limit do not exclude content", () => {
  const a = card("a"), b = card("b"), c = card("c");
  const result = selectHomepageCards([block("hidden", "featured", false),
    { ...block("pins", "featured"), limit: 1 }, block("remote", "remote")],
    [{ blockKey: "hidden", card: a }, { blockKey: "pins", card: b }, { blockKey: "pins", card: c }],
    { remote: [a, b, c] });
  assert.deepEqual(result[2].cards.map(c => c.id), ["a", "c"]);
});
test("duplicate pins and automatic content appear only once across the homepage", () => {
  const a = card("a"), b = card("b"), c = card("c");
  const result = selectHomepageCards([block("pins", "featured"), block("remote", "remote"), block("more", "marketplace")],
    [{ blockKey: "pins", card: a }, { blockKey: "pins", card: { ...a, id: "duplicate" } }],
    { remote: [a, b, c], marketplace: [a, b, c] });
  assert.deepEqual(result.flatMap(b => b.cards.map(c => c.contentKey)), [a.contentKey, b.contentKey, c.contentKey]);
});
test("unpinning restores eligibility for automatic lists", () => {
  const a = card("a");
  assert.equal(selectHomepageCards([block("remote", "remote")], [], { remote: [a] })[0].cards[0].id, "a");
});
