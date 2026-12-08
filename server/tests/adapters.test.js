import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as ashby from "../src/radar/adapters/ashby.js";
import * as greenhouse from "../src/radar/adapters/greenhouse.js";
import * as lever from "../src/radar/adapters/lever.js";
import { ADAPTERS, getAdapter } from "../src/radar/adapters/index.js";

const fixture = (name) =>
  JSON.parse(
    fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8")
  );

test("greenhouse adapter parses the saved Figma board response", () => {
  const postings = greenhouse.parse(fixture("greenhouse-figma.json"), "Figma");

  assert.equal(postings.length, 2);
  const first = postings[0];
  assert.equal(first.source, "greenhouse");
  assert.equal(first.externalId, "6280374004");
  assert.equal(first.company, "Figma");
  assert.match(first.title, /Account Executive/);
  assert.match(first.location, /San Francisco/);
  assert.equal(first.remote, false);
  assert.match(first.url, /^https:\/\//);
  assert.ok(first.postedAt instanceof Date);
  assert.ok(first.description.length > 0);
  assert.ok(!first.description.includes("<p>"));
});

test("lever adapter parses the saved leverdemo board response", () => {
  const postings = lever.parse(fixture("lever-leverdemo.json"), "Lever Demo");

  assert.equal(postings.length, 2);
  const first = postings[0];
  assert.equal(first.source, "lever");
  assert.equal(first.externalId, "ad208490-4052-4f91-a57e-433f2d1e484b");
  assert.equal(first.company, "Lever Demo");
  assert.equal(first.title, "Customer Success Manager");
  assert.equal(first.location, "Atlanta, Georgia");
  assert.equal(first.remote, false);
  assert.equal(first.stipendText, "USD 85000-175000 per-year-salary");
  assert.ok(first.postedAt instanceof Date);
  assert.match(first.url, /^https:\/\/jobs\.lever\.co\//);
});

test("ashby adapter parses the saved Linear board response", () => {
  const postings = ashby.parse(fixture("ashby-linear.json"), "Linear");

  assert.equal(postings.length, 2);
  const first = postings[0];
  assert.equal(first.source, "ashby");
  assert.equal(first.externalId, "d3bc1ced-3ce4-4086-a050-555055dbb1ff");
  assert.equal(first.company, "Linear");
  assert.equal(first.title, "Senior / Staff Fullstack Engineer");
  assert.equal(first.location, "Europe");
  assert.equal(first.remote, true);
  assert.equal(first.stipendText, "");
  assert.ok(first.postedAt instanceof Date);
});

test("adapters expose one interface and unknown ATS is a clear error", () => {
  for (const adapter of Object.values(ADAPTERS)) {
    assert.equal(typeof adapter.source, "string");
    assert.equal(typeof adapter.buildUrl, "function");
    assert.equal(typeof adapter.parse, "function");
  }
  assert.equal(getAdapter("greenhouse").source, "greenhouse");
  assert.throws(() => getAdapter("workday"), /Unknown ATS "workday"/);
});
