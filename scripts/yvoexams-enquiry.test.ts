import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEnquiry, isBot } from "../src/lib/yvoexams/enquiry-schema.js";

const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
const valid = { name: "Test Student", email: " Test@Example.com ", exam: "NCLEX-RN", interest: "programme", method: "email", consent: "on" };

test("a valid email enquiry is accepted and normalised", () => {
  const r = parseEnquiry(form({ ...valid, message: "  Exam in March  ", sourcePath: "/exams/nclex-rn" }));
  assert.ok(r.ok);
  assert.equal(r.data.email, "test@example.com");
  assert.equal(r.data.message, "Exam in March");
  assert.equal(r.data.sourcePath, "/exams/nclex-rn");
});

test("missing fields and consent are reported per field", () => {
  const r = parseEnquiry(form({ interest: "programme", method: "email" }));
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.fieldErrors ?? {}).sort(), ["consent", "email", "exam", "name"]);
});

test("WhatsApp and phone contact need a plausible phone number", () => {
  assert.equal(parseEnquiry(form({ ...valid, method: "whatsapp" })).ok, false);
  assert.equal(parseEnquiry(form({ ...valid, method: "phone", phone: "12" })).ok, false);
  assert.equal(parseEnquiry(form({ ...valid, method: "whatsapp", phone: "+1 555 000 0000" })).ok, true);
});

test("unknown choices, oversized input and foreign source paths are handled", () => {
  assert.equal(parseEnquiry(form({ ...valid, interest: "refund" })).ok, false);
  assert.equal(parseEnquiry(form({ ...valid, method: "fax" })).ok, false);
  assert.equal(parseEnquiry(form({ ...valid, message: "x".repeat(2001) })).ok, false);
  assert.equal(parseEnquiry(form({ ...valid, name: "x".repeat(101) })).ok, false);
  const r = parseEnquiry(form({ ...valid, sourcePath: "https://evil.example/" }));
  assert.ok(r.ok);
  assert.equal(r.data.sourcePath, undefined);
});

test("honeypot flags bots only when filled", () => {
  assert.equal(isBot(form(valid)), false);
  assert.equal(isBot(form({ ...valid, website: "http://spam" })), true);
});
