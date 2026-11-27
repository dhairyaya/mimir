import test from "node:test";
import assert from "node:assert/strict";
import { parseHttpUrl } from "../src/lib/validate.js";

test("keeps http and https links", () => {
  assert.equal(parseHttpUrl("https://example.com/careers/1"), "https://example.com/careers/1");
  assert.equal(parseHttpUrl("http://example.com"), "http://example.com/");
});

test("treats an empty link as optional", () => {
  assert.equal(parseHttpUrl(""), "");
  assert.equal(parseHttpUrl(undefined), "");
});

test("rejects non-http schemes", () => {
  assert.equal(parseHttpUrl("javascript:alert(1)"), null);
  assert.equal(parseHttpUrl("data:text/html,hi"), null);
  assert.equal(parseHttpUrl("not a url"), null);
});
