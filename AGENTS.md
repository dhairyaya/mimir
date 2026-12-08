# AGENTS.md — Job Radar (MERN)

This file is the implementation contract for this repository. Read it before changing
code. The product spec is `Job Radar Complete Project Guide.pdf`; this file turns that
spec into rules an agent can follow without re-litigating the design.

## 1. What this is

A personal internship radar. The current build is the **MERN foundation**: JWT
authentication, a responsive dashboard shell, and a job tracker (add, filter, change
status, delete). The product direction is unchanged: watch public company ATS feeds,
normalise and de-duplicate postings, filter and score them against one person's profile,
explain the score, check for scams, prepare an honest application kit, track outcomes, and
report what is working.

It is **not** an auto-applier. The human clicks Submit. Always.

## 2. Non-negotiable principles

1. **Truthful.** The app may reorder and reframe existing resume content. It must never
   invent a skill, employer, project, date, or metric. Every skill on a tailored resume
   must be backed by a base-resume item or a `skill_evidence` row.
2. **Human in control.** No auto-submit, no assessment answering, no captcha bypass.
   Tailored resumes and drafts are shown as diffs and require approval.
3. **Honest numbers.** Scores are deterministic, explainable, and shown as High / Medium /
   Low. Outcome statistics are descriptive only and labelled **early signal** until there
   are at least 30 outcomes. Never claim causation.
4. **Evidence before features.** Do not add a feature that does not save measurable time
   or plausibly raise replies. Deferred list in section 12 stays deferred.
5. **No scraping restricted sites.** Only public ATS APIs, official feeds, and email the
   user receives. LinkedIn / Naukri / Indeed are read through alerts the user forwards,
   never scraped.
6. **Secrets stay server-side.** `JWT_SECRET`, `MONGO_URI`, and any future API keys come
   from environment variables. Never ship them to `client/` or expose them through a
   `VITE_` variable.
7. **Privacy.** Read-only email access only. One-click export and delete. Sensitive
   fields are typed by the user or encrypted; this build does not store ID numbers.

## 2b. Local tooling layer (project-only)

Everything in this section is installed under this repository. **Never write to
`~/.config/opencode`.** The project-root `opencode.json` loads the local plugin; commands
and skills are discovered from `.opencode/`.

### Ponytail — lean Node/React only

- Use native Tailwind utility classes. No component kit, no CSS-in-JS, no animation
  library. `lucide-react` is the only icon dependency.
- Use Mongoose schemas and model methods, standard Express `Router` + middleware, and
  built-in React hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, context).
  Use the native `fetch` wrapper in `client/src/lib/api.js`; do not add Axios.
- Use the standard library or an already-installed package before adding a dependency.
  Never add a dependency for a few lines.
- Write the smallest complete diff. Delete dead code. No speculative abstractions,
  service layers, state managers, or "for later" options.
- Keep server and client boundaries clean. `VITE_*` variables are public; never put a
  secret in one.
- New non-trivial logic (a branch, a parser, money, auth, security) leaves one small test.
  A known limit gets a comment: `shortcut: <the limit>, <when to upgrade>`.
- Ponytail commands: `/ponytail`, `/ponytail-review`, `/ponytail-audit`,
  `/ponytail-debt`, `/ponytail-gain`, `/ponytail-help`.

### Founder Skill — validate MVP value before building

Before adding **any** new screen, feature, scraper, or source, answer these in writing:

1. Which real user job does it do that the current build does not?
2. What is the smallest test (one user, one role, one company, one week)?
3. What does it cost to maintain (API churn, auth, rate limits, terms)?
4. Which metric moves (time to log a role, alert delay, relevance, recall, action rate,
   reply rate)?
5. Can an installed package, existing route, RSS feed, or email alert do it?

If the answers are weak, record the decision in `docs/decisions/` and **do not build it**.
The umbrella skill is `.opencode/skills/founder-skill/SKILL.md`; the eleven lenses live in
its `subskills/` directory.

### Napkin — the project runbook

- Read `.opencode/napkin/napkin.md` at the start of every session and apply it silently.
- Update it whenever a MERN architecture decision, design token, env var, API route,
  scraper quirk, user directive, or recurring bug appears.
- Keep it curated, not a journal: category order by priority, max 10 items per category,
  every item dated with an explicit `Do instead:` action.
- `AGENTS.md` wins on conflict; fix the napkin note.

## 3. Stack and commands

- Node.js 20+ (tested on 26), npm workspaces, no global installs.
- React 19 + Vite 8 + Tailwind CSS 4 + `lucide-react`.
- Node.js + Express 5 + Mongoose 9 + MongoDB.
- JWT (`jsonwebtoken`) + `bcrypt`.
- No server build step. The client builds with Vite.

```powershell
# From the project root. All packages install into this repo's node_modules.
npm install
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env

npm run dev        # API on :5000 and Vite on :5173
npm test           # node:test, no database or network
npm run build      # client production build
npm start          # API only
```

MongoDB must be running at `MONGO_URI` for auth and job routes. The API still starts and
`GET /api/health` still answers when MongoDB is down; health reports `db: "disconnected"`.

## 4. Repository map

```
package.json         npm workspaces + one-command dev script
opencode.json        project-local plugin registration (no global config)
AGENTS.md            this contract
README.md            quick start for a human
client/
  index.html         Inter font + root
  vite.config.js     React + Tailwind 4 plugin
  .env.example       VITE_API_URL
  src/
    main.jsx         React entry
    App.jsx          routes + providers
    index.css        Tailwind import + theme + focus baseline
    lib/             api wrapper, status tokens, date format, validation
    context/         AuthContext, ToastContext
    components/      AppShell, AuthLayout, TextField, StatusSelect,
                     AddJobDialog, TableSkeleton, ProtectedRoute
    pages/           Login, Register, Dashboard
server/
  .env.example       PORT, MONGO_URI, JWT_SECRET, CLIENT_ORIGIN
  config/            profile.example.json, watchlist.example.json (radar)
  src/
    server.js        env check + listen
    app.js           Express app, helmet, CORS, JSON, health, error handler
    config/          env loading, Mongo connection
    models/          User, Job, Posting, RadarRun
    middleware/      requireAuth, rateLimit
    routes/          auth, jobs, radar
    radar/
      adapters/      greenhouse.js, lever.js, ashby.js behind one interface
      normalise.js   canonical posting shape, HTML stripping
      dedupe.js      source+externalId, then company+title+location
      filters.js     hard filters from profile.json, with reasons
      matching.js    deterministic score + breakdown
      config.js      profile/watchlist loading and validation
      health.js      per-board report + totals
      runner.js      fetch, filter, dedupe, score one pass
      notify/        console alert summary (no email)
  tests/             auth, validation, radar parser/filter/score tests
    fixtures/        real saved public ATS payloads
docs/decisions/      founder-skill decision notes
docs/decision-log.md running decision log
archive/             Python/FastAPI prototype (gitignored, not runtime)
```

## 5. Data invariants

- `User.email` is unique, lowercased, and trimmed. `User.password` has `select: false` and
  is hashed with bcrypt (12 rounds) before save.
- JWT `sub` is the user id. Default expiry is 7 days.
- `Job.owner` is required. **Every** job query filters by `owner: req.userId`. No endpoint
  may read or mutate another user's record.
- `Job.status` is one of `new`, `shortlisted`, `applied`, `rejected`, `offer`.
- `Job.url` is optional but must be `http(s)`. Reject `javascript:` and other schemes on
  the server.
- Mongoose timestamps are ISO-8601 UTC. The client formats dates for display and uses
  `tabular-nums`.
- API errors are `{ "message": "..." }`. Success shapes are listed in section 7.
- No secret ever appears in `client/` or the built bundle.

## 6. Auth contract

- `POST /api/auth/register` accepts `{name, email, password}`. Password is 8–72
  characters. Returns `201 {token, user}`.
- `POST /api/auth/login` accepts `{email, password}`. Returns `200 {token, user}`.
- `GET /api/auth/me` requires `Authorization: Bearer <token>`. Returns `200 {user}`.
- `user` is always `{id, name, email}`. Never return the password hash.
- Login failures return a generic `401` message. Duplicate email returns `409`.
- The client stores the token in `localStorage` under `jobradar.token`, sends it as a
  Bearer token, and clears it on logout or a `401` from `/auth/me`.
- `JWT_SECRET` is required. The server exits at startup if it is missing. There is no
  fallback secret.
- No refresh tokens or rotation yet. `shortcut: localStorage token, upgrade when
  refresh-token rotation and httpOnly cookies are justified`.
- `helmet` sets security headers on every response.
- `/api/auth/login` is limited to 10 attempts per 15 minutes per IP and
  `/api/auth/register` to 5 attempts per hour per IP. Over-limit requests return
  `429 {message}`.

## 7. API contract

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | No | `{status, db, uptime}` |
| `POST` | `/api/auth/register` | No | Create account, return token |
| `POST` | `/api/auth/login` | No | Sign in, return token |
| `GET` | `/api/auth/me` | Bearer | Current user |
| `GET` | `/api/jobs` | Bearer | Owned jobs, newest first |
| `POST` | `/api/jobs` | Bearer | Create a job |
| `PATCH` | `/api/jobs/:id` | Bearer | Update owned job fields/status |
| `DELETE` | `/api/jobs/:id` | Bearer | Delete owned job |
| `GET` | `/api/radar/postings` | Bearer | Radar postings, optional `status`/`feedback` filter |
| `PATCH` | `/api/radar/postings/:id` | Bearer | Set posting `status` / `userFeedback` |
| `POST` | `/api/radar/postings/:id/save` | Bearer | Copy a posting into the Job tracker |
| `POST` | `/api/radar/run` | Bearer | Run one radar pass now |
| `GET` | `/api/radar/health` | Bearer | Latest run report per board |

`GET /api/jobs` returns `{jobs: [...]}`. Create/update return `{job}`. Delete returns
`204`. Invalid ids return `404`; invalid input returns `400`; a missing database returns
`503`.

Radar routes return `{postings: [...]}` (sorted by score), `{posting}`, `{job, posting}`,
or `{run, inserted, alerts}`. Unknown enum values return `400`; a missing posting returns
`404`; saving the same posting twice returns `409`; invalid config returns `500` with the
config error message. See `docs/radar-config.md`.

### Server layout for the radar (Step 1, implemented)

The radar is a server-side pipeline. Keep each stage in its own small module; no SQL and
no Python.

```text
server/src/
  app.js              Express app, helmet, CORS, health, error handler
  server.js           env check + listen
  config/             env, Mongo connection, profile.json, watchlist.json
  models/             User, Job, Posting (Step 1)
  middleware/         requireAuth, rateLimit
  routes/             auth, jobs, radar (Step 1)
  radar/
    adapters/         greenhouse.js, lever.js, ashby.js behind SourceAdapter
    normalise.js      one posting shape
    dedupe.js         source+externalId and normalised company+title+location
    filters.js        hard filters from config/profile.json
    matching.js       deterministic score + explainable breakdown
    notify/           console/DB alert first; no email or recruiter messaging
    health.js         per-board status, HTTP errors, fetched/new/filtered counts
    runner.js         poll all watchlist boards and record every failure
server/tests/
  *.test.js           node:test; no MongoDB, network, Telegram, or LLM
  fixtures/           saved public ATS payloads
```

Mongoose models replace the old SQLite tables: `User`, `Job`, and `Posting` (Step 1).
There are no SQL migrations. Use the root npm commands from section 3; there is no
pytest, ruff, or Python virtualenv.

## 8. UI/UX contract

- **Palette:** `slate-50` page, white surfaces, `slate-950` text, `slate-500` muted text,
  `slate-200` 1px borders, `indigo-600` primary. No second accent.
- **Status badges:** emerald for `shortlisted` and `offer`, amber for `new`, indigo for
  `applied`, rose for `rejected`.
- **Type:** Inter with system sans fallback. Use `tabular-nums` for metrics and dates.
- **Spacing:** `p-6` cards, `gap-6` grids, generous whitespace, `shadow-sm` instead of
  heavy shadows.
- **Layout:** collapsible desktop sidebar, mobile drawer with backdrop + Escape close,
  sticky top header with search and status filter, responsive table (columns hide on
  small screens).
- **States:** skeleton loaders for stats and rows, empty state with a primary CTA,
  distinct no-results state with "Clear filters", inline field errors, toast notifications
  for create/update/delete failures and successes.
- **Accessibility:** visible focus rings on every interactive element, labelled inputs,
  `aria-invalid` + `aria-describedby` on errors, `aria-live` toast region, native
  `<dialog>` for the add-role form, keyboard-operable controls.
- **No heavy UI framework.** Tailwind utilities, `lucide-react`, and small local
  components only.

## 9. Product rules for planned features

These are not implemented in the MERN foundation yet. When they are built, keep these
contracts.

- **Matching order:** hard filters → canonical skill matching → deterministic score
  (skills 35%, role 15%, freshness 15%, location 10%, stipend 10%, company 15%) →
  optional LLM rephrasing that cannot change the score → scam check → referral check.
  Bands: High ≥70, Medium ≥45, Low. Card class is strategy, not fit.
- **Resume safety:** allowed skills = base resume ∪ `skill_evidence`. Per item, a
  mentioned skill must be declared on that item. `validate_resume` rejects unknown
  skills, added/removed items, and changed evidence links. Every change appears in a diff.
  The fake-skill test (injecting `Kubernetes` into a Node bullet) must keep failing.
- **Scam checks:** labels `Looks fine`, `Check this`, `Avoid`. `Avoid` needs a strong
  rule; ambiguity leans to `Check this`. Always show reasons. Never silently block a
  company. Log user overrides.
- **Insights:** counts and rates only. Label every outcome view **early signal** while
  applications < 30. Silence is `no_response`, never a rejection. Report associations,
  never causes.
- **Delivery:** Telegram alert includes card class, company type/size, role, location,
  stipend, freshness, fit band, stack match, missing skills, why, signals, trust, link,
  and Relevant / Not relevant buttons. No duplicate alert for the same job.

## 10. Testing rules

Every change must keep these green:

```powershell
npm test
npm run build
```

- Server tests use Node's built-in test runner and must not call MongoDB, the network,
  Telegram, or an LLM. Inject fakes.
- Add a test for new auth, validation, ownership, scoring, or parsing logic.
- When ATS adapters return, parse saved fixtures under `server/tests/fixtures/`; never hit
  a live API in tests.
- The client build must pass; there is no separate client test runner yet.

## 11. Privacy and safety

- `.env` is gitignored; `server/.env` and `client/.env` are local only.
- The JWT lives in `localStorage`. That is an XSS tradeoff, documented above. Do not add
  third-party scripts to the client.
- `GET /api/export` and `DELETE /api/data` are planned, not implemented. Add them with an
  explicit confirmation string and per-user scoping.
- Gmail integration is deliberately not implemented. If added, it must be read-only and
  documented.
- Autofill is deferred until the tracker has a measured time cost.

## 12. Deferred until the core proves itself

Mentor chat, offer comparison, calendar sync, GitHub/portfolio check, news digest,
interview prep plans, browser autofill, Gmail connector, multi-user accounts, refresh
tokens, and any UI component framework.

## 13. Build status (honest)

> Status is updated only when the code and its tests exist. Until then a step is
> **Planned**. Do not mark a step Done from a scaffold.

**Current step:** Step 2 — Reliability (Step 1 complete, pending review).

| Guide step | Status in this repo |
|---|---|
| MERN foundation | **Done (scaffold):** workspaces, Express API, Mongo models, JWT/bcrypt auth routes, dashboard shell, job tracker, health endpoint. Build + health + dev server verified; end-to-end auth needs a running MongoDB. |
| 0 Baseline | Planned: spreadsheet template + metrics definitions |
| 1 Core radar | **Done (Step 1):** Posting model, Greenhouse/Lever/Ashby adapters on real saved fixtures, normalise, two dedupe passes, hard filters, deterministic score + breakdown, runner health, console alerts, authenticated radar routes. Runs on demand; scheduling is planned. |
| 2 Reliability | Planned: fixtures, source health, daily message, zero-result warning |
| 3 Use it for real | Partial: manual add/status/delete works; feedback buttons and scheduled poll planned |
| 4 Fix discovery | Planned: ATS detection helper; HN/company suggestions deferred |
| 5 Evaluation set | Planned: apply/skip labels + agreement metric |
| 6 Tracker | **Partial:** job records and statuses, plus optional Phase B metadata (source, company type/size, resume version, referral, posted/applied dates, outcome, period) and computed `hoursSincePosting`; application stages, follow-up flag, resume link planned |
| 7 Trust checks | Planned: rule-based scam checker + override + tests |
| 8 Gaps + resume | Planned: evidence, gap types, prep plans, diff, fake-skill validator |
| 9 Autofill | Deferred by design |
| 10 Referrals | Planned: CSV import, company match, draft request |
| 11 Insights | Planned: descriptive stats, early-signal label, weekly review |
| 12 Evaluation | Planned: export + metrics + README/decision log |

The Python/FastAPI prototype is archived under `archive/python-prototype/` and is
gitignored. It is not part of the runtime.

## 14. Definition of done for a change

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] New behaviour is visible in the dashboard or API.
- [ ] No secret in client code; no new network call in tests.
- [ ] Job queries are scoped to `owner`.
- [ ] New non-trivial logic has a small test.
- [ ] `AGENTS.md` build status and the napkin are updated if a decision or step moved.

## 15. How to add a route or screen

1. Apply the Founder Skill gate in section 2b. Record a weak decision in `docs/decisions/`.
2. Add or extend a Mongoose model; keep ownership fields and enums explicit.
3. Add an Express route under `server/src/routes/`, use `requireAuth`, validate at the
   trust boundary, and scope queries by `req.userId`.
4. Add the client call to `client/src/lib/api.js`; keep the fetch wrapper.
5. Add the screen/state with a skeleton, empty state, inline validation, and toast.
6. Add a server test; run `npm test` and `npm run build`.
7. Log new API routes, env vars, or design tokens in the napkin.
