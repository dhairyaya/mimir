import { rateLimit } from "express-rate-limit";

const message = { message: "Too many attempts. Try again later." };

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message,
});

export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message,
});
// shortcut: in-memory limiter, upgrade to a shared store when running multiple API instances.
