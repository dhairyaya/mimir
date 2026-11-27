import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { requireAuth } from "../src/middleware/auth.js";

process.env.JWT_SECRET = "test-secret";

function run(authorization) {
  const req = { headers: { authorization } };
  let status = 200;
  let body;
  let nextCalled = false;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  return { req, status, body, nextCalled };
}

test("rejects a missing bearer token", () => {
  const result = run();
  assert.equal(result.status, 401);
  assert.equal(result.nextCalled, false);
});

test("accepts a valid token and exposes the user id", () => {
  const token = jwt.sign({ sub: "user_123" }, process.env.JWT_SECRET);
  const result = run(`Bearer ${token}`);
  assert.equal(result.nextCalled, true);
  assert.equal(result.req.userId, "user_123");
});

test("rejects an invalid token", () => {
  const result = run("Bearer nope");
  assert.equal(result.status, 401);
  assert.equal(result.nextCalled, false);
});
