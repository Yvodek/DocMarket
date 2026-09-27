import { test } from "node:test";
import assert from "node:assert/strict";
import { PAYMENT_KINDS, paymentMethodSchema, saleSchema, canDownload } from "../src/lib/guide-sales-config";
const base = { label: "Receiving account", destination: "Test destination", account: "", network: "", instructions: "", enabled: true, displayOrder: 0 };
test("all six payment types validate their required receiving details", () => {
  for (const kind of PAYMENT_KINDS) {
    assert.ok(paymentMethodSchema.safeParse({ ...base, kind, account: "12345", network: "Example coin / network" }).success);
  }
  for (const kind of ["PAYBILL", "BANK", "CRYPTO"]) assert.equal(paymentMethodSchema.safeParse({ ...base, kind }).success, false);
});
test("only confirmed payments unlock downloads", () => {
  for (const status of ["PENDING", "SUBMITTED", "REJECTED", "REVOKED", "EXPIRED", "unknown"]) assert.equal(canDownload({ status }), false);
  assert.ok(canDownload({ status: "CONFIRMED" }));
});
test("invalid prices and currency values cannot be saved", () => {
  for (const priceCents of [0, -1, 0.5, NaN, 100000001]) assert.equal(saleSchema.safeParse({ priceCents, currency: "KES", enabled: true }).success, false);
  assert.equal(saleSchema.safeParse({ priceCents: 10000, currency: "<x>", enabled: true }).success, false);
});
