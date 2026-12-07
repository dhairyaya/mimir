import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Job from "../src/models/Job.js";

function makeJob(overrides = {}) {
  return new Job({
    owner: new mongoose.Types.ObjectId(),
    company: "Acme Labs",
    role: "Software Engineering Intern",
    ...overrides,
  });
}

const rejectsField = (field) => (error) => {
  assert.equal(error?.name, "ValidationError");
  assert.equal(error.errors[field]?.name, "ValidatorError");
  return true;
};

test("accepts every documented optional enum value", async () => {
  const job = makeJob({
    source: "greenhouse",
    companyType: "startup",
    companySize: "11-50",
    resumeVersion: "A",
    referral: "referral",
    postedAt: new Date("2026-01-01T00:00:00Z"),
    appliedAt: new Date("2026-01-02T00:00:00Z"),
    outcome: "interview",
    period: "app_assisted",
  });

  await job.validate();
});

test("rejects unknown enum values", async () => {
  await assert.rejects(
    makeJob({ companyType: "unicorn" }).validate(),
    rejectsField("companyType")
  );
  await assert.rejects(
    makeJob({ outcome: "ghosted" }).validate(),
    rejectsField("outcome")
  );
  await assert.rejects(
    makeJob({ referral: "walkin" }).validate(),
    rejectsField("referral")
  );
});

test("a job with none of the new fields still validates and serialises", async () => {
  const job = makeJob();

  await job.validate();

  const json = job.toJSON();
  assert.equal(json.companyType, undefined);
  assert.equal(json.postedAt, undefined);
  assert.equal(json.appliedAt, undefined);
  assert.equal(json.outcome, undefined);
  assert.equal(json.hoursSincePosting, null);
});

test("hoursSincePosting is the gap between postedAt and appliedAt", () => {
  const job = makeJob({
    postedAt: new Date("2026-01-01T00:00:00Z"),
    appliedAt: new Date("2026-01-02T12:00:00Z"),
  });

  assert.equal(job.toJSON().hoursSincePosting, 36);
});

test("hoursSincePosting needs both dates", () => {
  const postedOnly = makeJob({ postedAt: new Date("2026-01-01T00:00:00Z") });
  const appliedOnly = makeJob({ appliedAt: new Date("2026-01-02T00:00:00Z") });

  assert.equal(postedOnly.toJSON().hoursSincePosting, null);
  assert.equal(appliedOnly.toJSON().hoursSincePosting, null);
});
