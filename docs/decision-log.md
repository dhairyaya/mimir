# Decision Log

One entry per durable decision. Keep entries short; link to a longer note when one exists.

## 2026-11-27 — Pivot from Python/FastAPI to MERN

**Status:** Accepted

**Context:** The repository held a Python/FastAPI + SQLite prototype. The product needs a
single JavaScript stack for the radar, a responsive dashboard, and one-command local
development. The Python prototype had no git history in this directory.

**Decision:** Rebuild the runtime as npm workspaces:

- `client/`: React 19, Vite 8, Tailwind CSS 4, `lucide-react`.
- `server/`: Express 5, Mongoose 9, MongoDB, JWT, bcrypt.
- `archive/python-prototype/`: read-only reference, gitignored, never runtime.

**Why:**

- One language and one dependency workflow across client and server.
- React + Tailwind gives the dashboard the required polished, accessible states without a
  heavy UI framework.
- Mongoose models express the user-scoped `Job` invariants directly; no SQL migrations.
- Node's built-in test runner keeps tests dependency-light and offline.

**Consequences:**

- MongoDB must run for auth and job routes. Health still starts and reports
  `db: "disconnected"` when it is down.
- JWT is stored in `localStorage` for now; refresh tokens and httpOnly cookies are
  deferred.
- The old Python prototype is archived, not used, and not part of the build.
- Detailed founder-skill note: `docs/decisions/2026-11-27-mern-pivot.md`.
