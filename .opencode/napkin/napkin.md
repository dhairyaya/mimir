# Napkin Runbook — Job Radar (MERN)

## Curation Rules
- Re-prioritize on every read.
- Keep recurring, high-value notes only.
- Max 10 items per category.
- Each item includes date + "Do instead".

## Execution & Validation (Highest Priority)
1. **[2026-11-27] Install at the root, never globally**
   Do instead: run `npm install` from the project root. npm workspaces install into this
   repo's `node_modules`; never use `npm install -g`.

2. **[2026-11-27] Run both apps with one command**
   Do instead: `npm run dev` starts the Express API on `:5000` and Vite on `:5173`.
   `npm start` runs the API only.

3. **[2026-11-27] MongoDB is required for auth and jobs**
   Do instead: start MongoDB at `MONGO_URI` before register/login/job calls. The API and
   `/api/health` still start without it; health reports `db: "disconnected"`.

4. **[2026-11-27] Tests and the client build are the gate**
   Do instead: run `npm test` (node:test, no DB or network) and `npm run build` before
   calling a change done.

5. **[2026-11-27] A detached Vite process can exit after printing "ready"**
   Do instead: launch Vite through `npm run dev` in a persistent terminal or background
   shell. A `Start-Process` without stdin can report ready and then exit.

6. **[2026-11-27] Env files are local**
   Do instead: copy `server/.env.example` to `server/.env` and `client/.env.example` to
   `client/.env`. Both are gitignored; never commit them.

7. **[2026-11-27] Server tests live in `server/tests/`**
   Do instead: keep `node:test` files there and saved ATS responses in
   `server/tests/fixtures/`; never call a live API from a test.

## Architecture Decisions
1. **[2026-11-27] MERN monorepo with npm workspaces**
   Do instead: keep `client/` and `server/` as workspaces with one root lockfile and one
   `npm install`; do not create a second package manager or nested installs.

2. **[2026-11-27] JWT auth uses localStorage + Bearer, bcrypt 12 rounds**
   Do instead: return `{token, user}` from auth routes, store the token under
   `jobradar.token`, and send `Authorization: Bearer`. No refresh tokens yet.

3. **[2026-11-27] Every job belongs to one user**
   Do instead: always filter `Job` queries by `owner: req.userId`; never trust a job id
   alone. Keep the status enum `new / shortlisted / applied / rejected / offer`.

4. **[2026-11-27] React uses built-in hooks, fetch, and native `<dialog>`**
   Do instead: keep state local, use the `api` wrapper, and add UI with Tailwind
   utilities. No Redux, React Query, Axios, or component kit.

5. **[2026-11-27] Tailwind 4 is wired through `@tailwindcss/vite`**
   Do instead: put tokens in the `@theme` block in `client/src/index.css`; use utility
   classes in components. No `tailwind.config.js` unless a real requirement appears.

6. **[2026-11-27] The Python/FastAPI prototype is archived**
   Do instead: treat `archive/python-prototype/` as read-only reference. It is gitignored
   and is not a runtime dependency.

7. **[2026-11-27] OpenCode tooling stays project-local**
   Do instead: keep plugins, commands, skills, and runtime state under `.opencode/` and
   register them in the project-root `opencode.json`; never write to `~/.config/opencode`.

8. **[2026-11-27] Auth endpoints are helmet-protected and rate-limited**
   Do instead: keep `helmet()` global and the login/register limiters (10 per 15 minutes,
   5 per hour per IP). Use a shared store before running multiple API instances.

9. **[2026-11-27] Job metadata fields are optional; `hoursSincePosting` is computed**
   Do instead: keep `source`, `companyType`, `companySize`, `resumeVersion`, `referral`,
   `postedAt`, `appliedAt`, `outcome`, `period` optional so older jobs still load, reuse
   the enum arrays exported from `server/src/models/Job.js`, and never store
   `hoursSincePosting`; it is a virtual that is null unless both dates exist.

10. **[2026-12-08] Radar runs on demand from public ATS JSON only**
    Do instead: keep `server/config/profile.json` and `watchlist.json` local (gitignored,
    examples committed), poll only Greenhouse/Lever/Ashby public endpoints, run the
    pipeline in `server/src/radar/` via `POST /api/radar/run`, and never scrape
    LinkedIn/Naukri/Indeed/Glassdoor. Scores and alerts are deterministic.

## Design Tokens
1. **[2026-11-27] Light SaaS palette with one accent**
   Do instead: use `slate-50` pages, white surfaces, `slate-950` text, `slate-500` muted
   text, `slate-200` 1px borders, and `indigo-600` as the only primary accent.

2. **[2026-11-27] Semantic status badges**
   Do instead: emerald for `shortlisted` / `offer`, amber for `new`, indigo for
   `applied`, rose for `rejected`.

3. **[2026-11-27] Type and spacing**
   Do instead: Inter with system fallback; `tabular-nums` for metrics and dates; `p-6`
   cards, `gap-6` grids, `shadow-sm` instead of heavy shadows.

4. **[2026-11-27] Focus rings are part of the base layer**
   Do instead: keep the `:focus-visible` ring rule in `index.css`; do not remove outlines
   without replacing them with a visible ring.

## Env Vars
1. **[2026-11-27] Server env**
   Do instead: set `PORT`, `MONGO_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN` in
   `server/.env`. `JWT_SECRET` is required; the server exits without it.

2. **[2026-11-27] Client env**
   Do instead: set `VITE_API_URL` in `client/.env` (default
   `http://localhost:5000/api`). `VITE_*` values are public; never put a secret there.

## API Routes
1. **[2026-11-27] Current Express surface**
   Do instead: keep this table in sync when routes change.

   | Method | Path | Auth |
   |---|---|---|
   | GET | `/api/health` | No |
   | POST | `/api/auth/register` | No |
   | POST | `/api/auth/login` | No |
   | GET | `/api/auth/me` | Bearer |
   | GET | `/api/jobs` | Bearer |
   | POST | `/api/jobs` | Bearer |
   | PATCH | `/api/jobs/:id` | Bearer |
   | DELETE | `/api/jobs/:id` | Bearer |
   | GET | `/api/radar/postings` | Bearer |
   | PATCH | `/api/radar/postings/:id` | Bearer |
   | POST | `/api/radar/postings/:id/save` | Bearer |
   | POST | `/api/radar/run` | Bearer |
   | GET | `/api/radar/health` | Bearer |

## UI/UX Patterns
1. **[2026-11-27] App shell**
   Do instead: keep the collapsible desktop sidebar, mobile drawer with backdrop + Escape
   close, and sticky header search/status filter. Reuse `AppShell`; do not add a second
   navigation pattern.

2. **[2026-11-27] Loading, empty, and error states**
   Do instead: use `TableSkeleton` while loading, the empty state with a primary CTA when
   there are no roles, and a separate "Clear filters" state when filters hide everything.

3. **[2026-11-27] Forms and feedback**
   Do instead: validate inline on Login/Register and the add-role dialog, focus the first
   invalid field, show API failures in an alert, and use `useToast` for action results.

## User Directives
1. **[2026-11-27] Loop back before a crucial project change**
   Do instead: state the deployment impact and ask before changing architecture or scope.

2. **[2026-11-27] Deployment is a requirement, not an afterthought**
   Do instead: keep the app runnable with one command, environment-driven config, and a
   documented MongoDB dependency.

3. **[2026-11-27] No global installs**
   Do instead: install dependencies only into this repository's workspace
   `node_modules`.

4. **[2026-11-27] Human in control**
   Do instead: never add auto-submit, assessment answering, or captcha bypass. The user
   clicks Submit.

## Bugs & Fixes
1. **[2026-11-27] A down MongoDB can hang requests through Mongoose buffering**
   Do instead: keep `bufferCommands` false and map Mongo/Mongoose errors to `503` in the
   Express error handler.

2. **[2026-12-08] `node --watch` restarts the API when Vite writes to `node_modules`**
   Do instead: run the server as `node --watch-path=src src/server.js` so only `server/src`
   changes restart it; a repo-wide watch drops in-flight requests.
