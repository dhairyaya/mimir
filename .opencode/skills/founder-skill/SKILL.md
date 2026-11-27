---
name: Founder Skill
description: Validate MVP priority and real job-hunt value before building a new Job Radar scraper or feature, using 11 founder lenses (board, competitors, consumer panel, pricing, offer, CFO, marketing, brand, ops, launch, plan). Use when asked "should we build this", "is this worth it", "validate this", "what is the MVP", "will this get more replies", or before adding a source or major feature.
---

# Founder Skill

A validation pack for deciding whether a feature deserves to exist. The eleven lenses were
authored by Jake Schincariol (MIT). This project uses them for one job: **do not build a new
scraper or feature until it has a credible, measurable job-hunt payoff.**

## Rule for Job Radar

Validate MVP priority and real job-hunt value **before** building any new scraper or
feature. A proposal is not ready to build until all five questions have concrete answers:

1. **Coverage:** Which real postings does this add that the current ATS feeds miss?
   Name the companies/sources and roughly how many relevant roles per week.
2. **Smallest test:** What is the cheapest test? Manual search, one company, one week, a
   forwarded alert. Prefer the test over the full build.
3. **Maintenance cost:** What breaks? API changes, auth, rate limits, terms of service,
   scraping restrictions, new dependencies.
4. **Metric moved:** Which number improves — alert delay, relevance, recall, action rate,
   reply rate? State the baseline and the target.
5. **Reuse:** Can an installed package, existing adapter, RSS feed, or email alert do it?

If the answers are weak or the metric is unclear, **record the decision and skip**. A
decision log entry is a successful outcome.

## The eleven lenses

Read only the lens the decision needs. Paths are relative to this skill directory.

| Lens | Use it for | File |
|---|---|---|
| Board | Pressure-test the idea; fund / fund-if / pass | `subskills/founder-board/SKILL.md` |
| Competitors | What already solves this, at what cost | `subskills/founder-competitors/SKILL.md` |
| Consumer panel | Simulated target users; objections, not forecasts | `subskills/founder-consumer/SKILL.md` |
| Pricing | What the user would pay in time/money | `subskills/founder-pricing/SKILL.md` |
| Offer | Make the feature worth using | `subskills/founder-offer/SKILL.md` |
| CFO | Real cost: hours, hosting, API calls, maintenance | `subskills/founder-cfo/SKILL.md` |
| Marketing | How the feature gets used, not just shipped | `subskills/founder-marketing/SKILL.md` |
| Brand | Naming and clarity (rarely needed here) | `subskills/founder-brand/SKILL.md` |
| Ops | Day-two operations, failure modes, ownership | `subskills/founder-ops/SKILL.md` |
| Launch | The smallest real-world test and a dated plan | `subskills/founder-launch/SKILL.md` |
| Plan | Compile a decision with a computed verdict | `subskills/founder-plan/SKILL.md` |

Supporting Python tools live beside the relevant subskill. They use the standard library
only and never touch the network.

## Workflow

1. State the proposal in one sentence and the metric it should move.
2. Run the **smallest** lens that can kill it: usually Competitors, CFO, or Board.
3. For a Job Radar source, start with the five questions above. A one-company, one-week
   manual test beats a new adapter.
4. If it survives, write a short decision note in `docs/decisions/` with: proposal,
   evidence, cost, metric, verdict, and the smallest next test.
5. Build only the slice that the test justifies. Re-measure after the test window.
6. If it fails, keep the note. Do not delete the evidence.

## Hard rules

- No invented competitors, prices, reviews, quotes, or demand numbers.
- A simulated panel is a way to find objections, not a forecast. Read buy rates as an upper
  bound and confirm with real people.
- Every number traces to an input. A missing input is an error, never a guess.
- No scraping against a site's terms. Use public APIs and the user's own alerts.
- Do not let a feature replace applying by hand during the baseline period.
- Prefer deleting a feature to maintaining one that does not move a metric.
