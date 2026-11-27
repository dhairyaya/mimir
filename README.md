# Job Radar

A personal internship radar. The current build is the **MERN foundation**: JWT auth, a
responsive dashboard shell, and a job tracker (add, search, filter, change status,
delete). It is not an auto-applier — you click Submit.

## Stack

- **Client:** React 19 + Vite 8 + Tailwind CSS 4 + `lucide-react`
- **Server:** Node.js + Express 5
- **Database:** MongoDB + Mongoose 9
- **Auth:** JWT (`jsonwebtoken`) + `bcrypt`

## Prerequisites

- Node.js 20+ (tested on 26)
- A running MongoDB instance (local or Atlas)

No global npm packages are needed. Everything installs into this repository's workspace
`node_modules/`.

## Quick start

From the project root:

```powershell
npm install
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Open `server/.env` and set a real `JWT_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start both apps:

```powershell
npm run dev
```

- Dashboard: http://localhost:5173
- API health: http://localhost:5000/api/health

If MongoDB is not running, the API still starts and health reports
`"db": "disconnected"`. Auth and job routes return `503` until MongoDB is available.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Express API on `:5000` + Vite dev server on `:5173` |
| `npm test` | Node test runner (no database or network) |
| `npm run build` | Production build of the client |
| `npm start` | Express API only |

## Environment

`server/.env`

| Variable | Purpose |
|---|---|
| `PORT` | API port, default `5000` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Required signing secret; the server exits without it |
| `CLIENT_ORIGIN` | Allowed browser origins, comma-separated (`http://localhost:5173,http://127.0.0.1:5173`) |

`client/.env`

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL, default `http://localhost:5000/api` |

`VITE_*` values are public. Never put a secret in the client.

## API

| Method | Path | Auth |
|---|---|---|
| `GET` | `/api/health` | No |
| `POST` | `/api/auth/register` | No |
| `POST` | `/api/auth/login` | No |
| `GET` | `/api/auth/me` | Bearer |
| `GET` | `/api/jobs` | Bearer |
| `POST` | `/api/jobs` | Bearer |
| `PATCH` | `/api/jobs/:id` | Bearer |
| `DELETE` | `/api/jobs/:id` | Bearer |

## Project layout

```
client/    React + Vite + Tailwind app
server/    Express + Mongoose API
docs/      decision notes
archive/   old Python/FastAPI prototype (gitignored, not runtime)
.opencode/ project-local OpenCode commands, skills, and runbook
```

## Notes

- The JWT is stored in `localStorage` for this build. Refresh tokens and httpOnly cookies
  are deliberately deferred.
- Job queries are scoped to the signed-in user on the server.
- The old Python scaffold is archived, not deleted. It is not required to run the app.
- Read `AGENTS.md` before changing architecture or adding a feature.
