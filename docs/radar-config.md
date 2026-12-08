# Radar config (Step 1)

The radar reads two plain JSON files from `server/config/`:

| File | Purpose |
|---|---|
| `profile.json` | What to match: roles, graduation year, locations, minimum stipend, skills |
| `watchlist.json` | Which public ATS boards to poll: company, ATS type, board token, company type/size |

If a file is absent the loader falls back to `profile.example.json` /
`watchlist.example.json`. If the chosen file is present but invalid (bad JSON, wrong
types, unknown ATS) the run fails with a clear message instead of running silently.

`profile.json` and `watchlist.json` are gitignored because they hold personal details;
only the examples are committed.

## profile.json

```json
{
  "roles": ["software engineering intern", "backend intern"],
  "graduationYear": 2027,
  "locations": ["bengaluru", "remote", "india"],
  "minStipendPerMonth": 20000,
  "skills": ["javascript", "react", "node.js"]
}
```

- `roles`: substrings matched against the job title. An internship title also matches a
  role by its leading word, so `software engineering intern` matches
  `Software Engineer, Intern`.
- `locations`: substrings matched against the posting location; `remote` postings always
  pass the location filter.
- `graduationYear`: only enforced when the description mentions a graduation year near a
  phrase like "graduating" or "class of".
- `minStipendPerMonth`: only enforced when the posting states a stipend.
- `skills`: matched as substrings in the title + description for scoring.

## watchlist.json

```json
{
  "companies": [
    {
      "name": "Figma",
      "ats": "greenhouse",
      "boardToken": "figma",
      "companyType": "mid-size",
      "companySize": "1001-5000"
    }
  ]
}
```

`ats` is one of `greenhouse`, `lever`, `ashby`. `companyType` is one of `startup`,
`mid-size`, `mnc`. `companySize` is free text. Unknown values fail the run.

Public endpoints used (no scraping of LinkedIn, Naukri, Indeed, or Glassdoor):

- Greenhouse: `https://boards-api.greenhouse.io/v1/boards/{token}/jobs?content=true`
- Lever: `https://api.lever.co/v0/postings/{slug}?mode=json&limit=200`
- Ashby: `https://api.ashbyhq.com/posting-api/job-board/{board}?includeCompensation=true`

## Pipeline

1. Fetch each board. HTTP/shape errors are recorded per board and logged.
2. Normalise to one posting shape; HTML is stripped.
3. Dedupe: `source + externalId`, then normalised `company + title + location`.
4. Hard filters: role, location/remote, graduation year, stated stipend. Every rejection
   is counted, never silently dropped.
5. Deterministic score (0–100):

| Component | Max | Rule |
|---|---|---|
| Skills | 35 | 7 per matched profile skill, capped |
| Role | 15 | title matches a configured role (see above) |
| Freshness | 15 | ≤7d 15, ≤14d 12, ≤30d 8, ≤60d 4, older/unknown 0 |
| Location | 10 | remote or configured match; 5 when no locations configured |
| Stipend | 10 | stated ≥ minimum 10; not stated 5; below minimum 0 |
| Company | 15 | startup 15, mid-size 12, MNC 10, unknown 8 |

Bands: High ≥ 70, Medium ≥ 45, Low below. The breakdown is stored on the posting.

6. Alert hook: postings scoring ≥ 70 are saved as `alerted` and summarised in the console.
   No email and no recruiter messages are sent.

## Limits

- `shortcut: stipend comparison ignores currency, upgrade when boards span currencies`
  — configure boards in the currency of `minStipendPerMonth`.
- `shortcut: radar runs on demand, add node-cron when automatic polling is needed`.
- Postings are shared across the single user account; there is no per-user posting
  collection yet.
