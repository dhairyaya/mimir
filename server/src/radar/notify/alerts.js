export const ALERT_THRESHOLD = 70;

export function buildAlertSummary(postings, threshold = ALERT_THRESHOLD) {
  const qualifying = postings.filter((posting) => posting.score >= threshold);
  return {
    count: qualifying.length,
    postings: qualifying.map((posting) => ({
      source: posting.source,
      externalId: posting.externalId,
      company: posting.company,
      title: posting.title,
      score: posting.score,
      url: posting.url,
    })),
  };
}

/** Console is the alert channel for Step 1: no email, no recruiter messaging. */
export function logAlertSummary(summary) {
  if (!summary.count) {
    console.info("[radar] no postings crossed the alert threshold.");
    return;
  }

  console.info(
    `[radar] ${summary.count} alert(s): ` +
      summary.postings
        .map((posting) => `${posting.company} — ${posting.title} (${posting.score})`)
        .join("; ")
  );
}
