---
name: Napkin
description: Maintain and consult the Job Radar runbook at .opencode/napkin/napkin.md. Use at the start of every session and whenever an architecture decision, scraper quirk, user directive, or reusable bug fix appears.
---

# Napkin

You maintain a per-repo markdown runbook, not a chronological log. The napkin must be
continuously curated for fast reuse in future sessions.

**This skill is always active. Every session. No trigger required.**

## Session Start: Read And Curate

First thing, every session, read `.opencode/napkin/napkin.md` before doing anything else.
Internalize what is there and apply it silently. Do not announce that you read it.

Every time you read it, curate it immediately:

- Re-prioritize items by importance (highest first).
- Merge duplicates and remove stale/low-signal notes.
- Keep only recurring, high-frequency guidance.
- Ensure each item contains an explicit "Do instead" action.
- Enforce category caps (top 10 per category).

If no napkin exists yet, create one at `.opencode/napkin/napkin.md`:

```markdown
# Napkin Runbook

## Curation Rules
- Re-prioritize on every read.
- Keep recurring, high-value notes only.
- Max 10 items per category.
- Each item includes date + "Do instead".

## Execution & Validation (Highest Priority)
1. **[YYYY-MM-DD] Short rule**
   Do instead: concrete repeatable action.

## Architecture Decisions
1. **[YYYY-MM-DD] Short rule**
   Do instead: concrete repeatable action.

## Scraper Quirks
1. **[YYYY-MM-DD] Short rule**
   Do instead: concrete repeatable action.

## User Directives
1. **[YYYY-MM-DD] Directive**
   Do instead: exactly follow this preference.
```

Adapt categories to the repo, but keep category structure and priority ordering. Do not use
raw journal-style entries.

## Continuous Runbook Updates

Update during work whenever you learn something reusable.

What qualifies:

- Frequent gotchas or surprising behavior in this repo/toolchain.
- User directives that affect repeated behavior.
- Non-obvious tactics that repeatedly work.
- Architecture decisions that a future change must respect.
- Scraper/API quirks that will recur.

What does not qualify:

- One-off timeline notes.
- Verbose postmortems without reusable action.
- Pure mistake logs without "Do instead" guidance.

Entry format requirements:

- Include date added (`[YYYY-MM-DD]`).
- Include short rule title.
- Include explicit `Do instead:` line.
- Keep wording concise and action-oriented.

## Category And Priority Policy

- Organize notes by category.
- Keep each category sorted by importance descending.
- Re-evaluate category choice and priority whenever editing.
- Maximum 10 items per category; if over 10, remove lowest-priority entries.
- Prefer fewer high-signal items over broad coverage.

## Precedence

`AGENTS.md` is the implementation contract. If a napkin note conflicts with `AGENTS.md`,
follow `AGENTS.md` and fix the napkin note. The product spec remains
`Job Radar Complete Project Guide.pdf`.

## Practical Rule

Think of the napkin as a live knowledge base for future execution speed and reliability,
not a history file.
