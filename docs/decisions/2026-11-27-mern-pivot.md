# Decision: pivot to a MERN foundation

- **Date:** 2026-11-27
- **Status:** Accepted
- **Owner:** Project user

## Context

The repository held a Python/FastAPI + SQLite prototype. The user asked to pivot to
React (Vite) + Tailwind, Express, MongoDB/Mongoose, and JWT/bcrypt, with a polished
dashboard shell and project-local OpenCode tooling. The Python prototype had no git
history in this directory, so it was archived instead of deleted.

## Decision

Build a MERN foundation with npm workspaces:

- `client/`: React 19, Vite 8, Tailwind 4, `lucide-react`, native hooks, native `<dialog>`.
- `server/`: Express 5, Mongoose 9, JWT auth, bcrypt hashing, owner-scoped job routes.
- `archive/python-prototype/`: read-only reference, gitignored.

The first user-facing slice is auth plus a job tracker: add a role, search/filter it,
change its status, and delete it.

## Founder Skill gate

1. **Real user job:** replace a spreadsheet for tracking internship applications; no ATS
   ingestion yet, so this is a stack and workflow foundation, not a new source.
2. **Smallest test:** one user, one role, sign up → add → change status → delete.
3. **Maintenance cost:** standard Mongo/JWT packages; no UI framework, no queue, no cache.
4. **Metric moved:** time to log and update a role; activation (first role added).
5. **Existing tools:** Vite, Tailwind, lucide-react, Express, Mongoose, jsonwebtoken, and
   bcrypt cover the slice. No custom abstraction was added.

## Explicitly skipped for now

ATS adapters, matching/scoring, scam checks, resume tailoring, insights, Telegram,
Gmail, export/delete, refresh tokens, and multi-user accounts. These stay in `AGENTS.md`
as planned contracts; they are not claimed as implemented.

## Consequences

- MongoDB must run for auth and jobs. Health still works without it and reports the
  disconnected state honestly.
- JWT is stored in `localStorage`; this is an XSS tradeoff, documented in `AGENTS.md`.
- The Python prototype is archived locally and ignored by git. It is not a runtime
  dependency.
