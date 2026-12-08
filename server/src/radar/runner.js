import { getAdapter } from "./adapters/index.js";
import { dedupePostings } from "./dedupe.js";
import { passesFilters } from "./filters.js";
import { createBoardReport, totalsFor } from "./health.js";
import { scorePosting } from "./matching.js";

/**
 * One radar pass: fetch every watchlist board, normalise, dedupe, filter and
 * score. Pure with respect to storage so tests can inject fetch and existing
 * postings. Every board failure is recorded and logged, never swallowed.
 */
export async function runRadar({
  watchlist,
  profile,
  existing = [],
  fetchImpl = fetch,
  now = new Date(),
}) {
  const boards = [];
  const collected = [];

  for (const company of watchlist.companies ?? []) {
    const board = createBoardReport(company);
    boards.push(board);

    try {
      const adapter = getAdapter(company.ats);
      const response = await fetchImpl(adapter.buildUrl(company.boardToken), {
        headers: { accept: "application/json", "user-agent": "JobRadar/1.0" },
      });
      board.httpStatus = response.status;

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const postings = adapter.parse(await response.json(), company.name);
      board.fetched = postings.length;
      board.status = "ok";

      for (const posting of postings) {
        collected.push({
          ...posting,
          boardToken: company.boardToken,
          companyMeta: {
            companyType: company.companyType,
            companySize: company.companySize,
          },
        });
      }
    } catch (error) {
      board.errors.push(error.message);
      console.error(
        `[radar] ${company.ats}/${company.boardToken} failed: ${error.message}`
      );
    }
  }

  const boardFor = (posting) =>
    boards.find(
      (board) => board.ats === posting.source && board.boardToken === posting.boardToken
    );

  const { unique, duplicates } = dedupePostings(collected, existing);
  for (const { posting } of duplicates) {
    boardFor(posting).duplicates += 1;
  }

  const postings = [];
  for (const posting of unique) {
    const verdict = passesFilters(posting, profile);
    if (!verdict.pass) {
      boardFor(posting).filtered += 1;
      continue;
    }

    const { score, breakdown } = scorePosting(
      posting,
      profile,
      posting.companyMeta,
      now
    );
    boardFor(posting).new += 1;
    postings.push({ ...posting, score, scoreBreakdown: breakdown });
  }

  const report = {
    startedAt: now,
    finishedAt: new Date(),
    boards,
    totals: totalsFor(boards),
  };

  return { postings, duplicates, report };
}
