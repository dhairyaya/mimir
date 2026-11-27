import test from "node:test";
import assert from "node:assert/strict";
import { loginLimiter, registerLimiter } from "../src/middleware/rateLimit.js";

function makeRequest(ip) {
  return {
    ip,
    app: { get: () => false },
    headers: {},
    method: "POST",
    url: "/api/auth",
    originalUrl: "/api/auth",
  };
}

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(key, value) {
      this.headers[key] = value;
      return this;
    },
    getHeader(key) {
      return this.headers[key];
    },
    append(key, value) {
      this.headers[key] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    send(payload) {
      this.body = payload;
      return this;
    },
    end() {
      return this;
    },
  };
}

async function call(limiter, ip) {
  const req = makeRequest(ip);
  const res = makeResponse();
  let nextCalled = false;
  let nextError;

  limiter(req, res, (error) => {
    nextCalled = true;
    nextError = error;
  });

  await new Promise((resolve) => setTimeout(resolve, 10));
  return { res, nextCalled, nextError };
}

test("login limiter blocks the 11th attempt from one IP", async () => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const result = await call(loginLimiter, "203.0.113.40");
    assert.equal(result.nextCalled, true);
    assert.equal(result.nextError, undefined);
  }

  const blocked = await call(loginLimiter, "203.0.113.40");
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.res.statusCode, 429);
  assert.equal(blocked.res.body.message, "Too many attempts. Try again later.");
});

test("register limiter blocks the 6th attempt from one IP", async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const result = await call(registerLimiter, "203.0.113.41");
    assert.equal(result.nextCalled, true);
  }

  const blocked = await call(registerLimiter, "203.0.113.41");
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.res.statusCode, 429);
});
