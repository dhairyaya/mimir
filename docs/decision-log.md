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

## 2026-12-08 — Radar core (Step 1)

**Status:** Accepted, pending review

**Context:** Step 1 needed a working radar pipeline on public ATS feeds, using only
official JSON endpoints and deterministic scoring.

**Decision:**

- A separate `Posting` model, keyed by a unique `{source, externalId}` index; postings are
  global because the app has one user.
- Three adapters (Greenhouse, Lever, Ashby) behind one `{source, buildUrl, parse}`
  interface, each parsed against a real saved response in `server/tests/fixtures/`.
- Two dedupe passes: source+externalId, then normalised company+title+location.
- Hard filters before scoring, every rejection counted.
- Score weights follow `AGENTS.md` section 9 (skills 35, role 15, freshness 15, location
  10, stipend 10, company 15) with explicit sub-rules; the breakdown is stored.
- Alerts at score ≥ 70 mark a posting `alerted` and log a console summary. No email or
  recruiter messaging.
- Radar runs on demand through `POST /api/radar/run`; scheduling is deferred.

**Consequences and limits:**

- Stipend comparison ignores currency (`shortcut:` in `docs/radar-config.md`).
- Config lives in `server/config/`; real files are gitignored, examples committed.
- `RadarRun` keeps the last 20 run reports for `GET /api/radar/health`.
- Live smoke run on 2026-12-08: Figma (Greenhouse) 139 and Linear (Ashby) 31 fetched;
  a matching test profile inserted 9 postings, 5 alerted; a second run inserted 0 and
  counted duplicates, proving idempotency.
