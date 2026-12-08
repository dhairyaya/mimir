import test from "node:test";
import assert from "node:assert/strict";
import {
  dedupePostings,
  matchKey,
  sourceKey,
} from "../src/radar/dedupe.js";
import {
  graduationYears,
  monthlyStipend,
  passesFilters,
} from "../src/radar/filters.js";
import { scorePosting } from "../src/radar/matching.js";
import { stripHtml, toPosting } from "../src/radar/normalise.js";
import { validateProfile, validateWatchlist } from "../src/radar/config.js";

const profile = {
  roles: ["software engineering intern"],
  locations: ["bengaluru"],
  skills: ["javascript", "react", "node.js", "mongodb"],
  graduationYear: 2027,
  minStipendPerMonth: 20000,
};

const posting = {
  source: "greenhouse",
  externalId: "1",
  company: "Acme",
  title: "Software Engineering Intern",
  location: "Bengaluru, India",
  remote: false,
  stipendText: "INR 30,000 per month",
  description: "We use javascript, react and node.js. Graduating in 2027.",
  postedAt: new Date("2026-12-01T00:00:00Z"),
  url: "https://acme.test/jobs/1",
};

test("normalise strips html and infers remote work", () => {
  assert.equal(stripHtml("<p>Hello &amp; welcome</p>"), "Hello & welcome");

  const remote = toPosting({
    source: "lever",
    externalId: 42,
    company: "Acme",
    title: "Backend Intern",
    location: "Remote - India",
    url: "https://acme.test/jobs/42",
  });

  assert.equal(remote.externalId, "42");
  assert.equal(remote.remote, true);
  assert.equal(remote.postedAt, undefined);

  assert.equal(
    toPosting({
      source: "lever",
      externalId: "9",
      company: "Acme",
      title: "Bad link",
      url: "javascript:alert(1)",
    }),
    null
  );
});

test("dedupe pass 1 rejects the same source + external id", () => {
  const existing = [{ ...posting }];
  const result = dedupePostings([{ ...posting }], existing);

  assert.equal(result.unique.length, 0);
  assert.equal(result.duplicates[0].reason, "source");
  assert.equal(sourceKey(posting), "greenhouse:1");
});

test("dedupe pass 2 rejects the same company + title + location elsewhere", () => {
  const existing = [{ ...posting }];
  const crossBoard = {
    ...posting,
    source: "lever",
    externalId: "other-id",
    company: "  ACME ",
    title: "software-engineering intern",
    location: "BENGALURU, india",
  };

  const result = dedupePostings([crossBoard], existing);

  assert.equal(result.unique.length, 0);
  assert.equal(result.duplicates[0].reason, "match");
  assert.equal(matchKey(crossBoard), matchKey(posting));
});

test("dedupe keeps genuinely new postings", () => {
  const result = dedupePostings(
    [
      { ...posting },
      { ...posting, externalId: "2", title: "Platform Intern" },
    ],
    []
  );

  assert.equal(result.unique.length, 2);
  assert.equal(result.duplicates.length, 0);
});

test("hard filters pass a matching internship", () => {
  const verdict = passesFilters(posting, profile);
  assert.equal(verdict.pass, true);
  assert.deepEqual(verdict.reasons, []);
});

test("hard filters explain each rejection", () => {
  assert.deepEqual(
    passesFilters({ ...posting, title: "Product Manager" }, profile).reasons,
    ["role"]
  );
  assert.deepEqual(
    passesFilters({ ...posting, location: "Berlin, Germany" }, profile).reasons,
    ["location"]
  );
  assert.deepEqual(
    passesFilters(
      { ...posting, description: "Graduating in 2029." },
      profile
    ).reasons,
    ["graduation_year"]
  );
  assert.deepEqual(
    passesFilters({ ...posting, stipendText: "INR 5,000 per month" }, profile)
      .reasons,
    ["stipend"]
  );
});

test("role filter also matches internship phrasing variants", () => {
  const internProfile = { roles: ["software engineering intern"], locations: [] };

  assert.equal(
    passesFilters(
      { ...posting, title: "Software Engineer, Intern" },
      internProfile
    ).pass,
    true
  );
  assert.deepEqual(
    passesFilters(
      { ...posting, title: "Data Analyst, Intern" },
      internProfile
    ).reasons,
    ["role"]
  );
});

test("stipend and graduation parsers are deterministic", () => {
  assert.equal(monthlyStipend("INR 30,000 per month"), 30000);
  assert.equal(monthlyStipend("USD 85,000-175,000 per-year-salary"), 7083);
  assert.equal(monthlyStipend(""), null);
  assert.deepEqual(graduationYears("Graduating in 2027 or 2028."), [2027, 2028]);
  assert.deepEqual(graduationYears("No year mentioned."), []);
});

test("scoring is deterministic and explainable", () => {
  const now = new Date("2026-12-03T00:00:00Z");
  const meta = { companyType: "startup" };

  const first = scorePosting(posting, profile, meta, now);
  const second = scorePosting(posting, profile, meta, now);

  assert.deepEqual(first, second);
  assert.equal(first.score, 86);
  assert.equal(first.breakdown.band, "high");
  assert.equal(first.breakdown.skills.score, 21);
  assert.deepEqual(first.breakdown.skills.missing, ["mongodb"]);
  assert.equal(first.breakdown.freshness.daysSincePosted, 2);
  assert.equal(first.breakdown.location.reason, "matched");
  assert.equal(first.breakdown.stipend.monthly, 30000);
  assert.equal(first.breakdown.company.type, "startup");
});

test("score rewards a fresher, richer posting and stays within 0-100", () => {
  const now = new Date("2026-12-03T00:00:00Z");
  const fresh = scorePosting(posting, profile, { companyType: "startup" }, now);
  const stale = scorePosting(
    posting,
    profile,
    { companyType: "mnc" },
    new Date("2027-12-03T00:00:00Z")
  );

  assert.ok(fresh.score > stale.score);
  assert.ok(fresh.score <= 100);
  assert.ok(stale.score >= 0);
});

test("config validators reject unusable files", () => {
  assert.throws(() => validateProfile({ roles: [], locations: [] }), /profile.skills/);
  assert.throws(
    () =>
      validateWatchlist({
        companies: [{ name: "Acme", ats: "workday", boardToken: "acme" }],
      }),
    /ats must be one of/
  );

  const ok = validateWatchlist({
    companies: [{ name: "Acme", ats: "greenhouse", boardToken: "acme" }],
  });
  assert.equal(ok.companies.length, 1);
});
