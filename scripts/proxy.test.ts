import assert from "node:assert/strict";
import test from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";

test("anonymous admin requests redirect to login and preserve the destination", () => {
  const response = proxy(new NextRequest("https://example.com/admin/guides?page=2"));
  const location = new URL(response.headers.get("location")!);
  assert.equal(location.pathname, "/admin/login");
  assert.equal(location.searchParams.get("next"), "/admin/guides?page=2");
});

test("login and public pages are not redirected", () => {
  for (const path of ["/admin/login", "/guides"]) {
    assert.equal(proxy(new NextRequest("https://example.com" + path)).headers.get("location"), null);
  }
});

test("a cookie passes the optimistic proxy check for server-side verification", () => {
  const request = new NextRequest("https://example.com/admin", { headers: { cookie: "dm_admin=unverified" } });
  assert.equal(proxy(request).headers.get("location"), null);
});
