import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { runRadar } from "../src/radar/runner.js";

const fixture = (name) =>
  JSON.parse(
    fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8")
  );

const watchlist = {
  companies: [
    { name: "Figma", ats: "greenhouse", boardToken: "figma", companyType: "mid-size" },
    { name: "Linear", ats: "ashby", boardToken: "linear", companyType: "startup" },
    { name: "Lever Demo", ats: "lever", boardToken: "leverdemo", companyType: "startup" },
  ],
};

const profile = {
  roles: ["account executive"],
  locations: ["san francisco"],
  skills: ["javascript"],
  graduationYear: null,
  minStipendPerMonth: 0,
};

function fakeFetch(url) {
  if (url.includes("boards-api.greenhouse.io")) {
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => fixture("greenhouse-figma.json"),
    });
  }
  if (url.includes("api.ashbyhq.com")) {
    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => fixture("ashby-linear.json"),
    });
  }
  return Promise.resolve({
    ok: false,
    status: 404,
    json: async () => ({}),
  });
}

test("runner counts fetched, duplicates, filtered, new and board errors", async () => {
  const existing = [
    {
      source: "greenhouse",
      externalId: "6280374004",
      company: "Figma",
      title: "Account Executive, Emerging Enterprise",
      location: "San Francisco, CA • New York, NY • United States",
    },
  ];

  const result = await runRadar({
    watchlist,
    profile,
    existing,
    fetchImpl: fakeFetch,
    now: new Date("2026-12-09T00:00:00Z"),
  });

  assert.deepEqual(result.report.totals, {
    boards: 3,
    fetched: 4,
    new: 1,
    filtered: 2,
    duplicates: 1,
    errors: 1,
  });

  const leverBoard = result.report.boards.find((board) => board.ats === "lever");
  assert.equal(leverBoard.status, "error");
  assert.equal(leverBoard.httpStatus, 404);
  assert.deepEqual(leverBoard.errors, ["HTTP 404"]);

  assert.equal(result.postings.length, 1);
  assert.equal(result.postings[0].title, "Account Executive, Enterprise");
  assert.ok(result.postings[0].score > 0);
  assert.equal(result.postings[0].scoreBreakdown.role.score, 15);

  assert.equal(result.duplicates.length, 1);
  assert.equal(result.duplicates[0].reason, "source");
});
