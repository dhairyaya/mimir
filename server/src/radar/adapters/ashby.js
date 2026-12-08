import { stripHtml, toPosting } from "../normalise.js";

export const source = "ashby";

export function buildUrl(boardToken) {
  return `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(
    boardToken
  )}?includeCompensation=true`;
}

export function parse(payload, company) {
  const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];

  return jobs
    .map((job) =>
      toPosting({
        source,
        externalId: job.id,
        company,
        title: job.title,
        location: job.location,
        remote: job.isRemote || job.workplaceType === "Remote",
        stipendText: job.compensation?.compensationTierSummary,
        postedAt: job.publishedAt,
        url: job.jobUrl || job.applyUrl,
        description: job.descriptionPlain || stripHtml(job.descriptionHtml),
      })
    )
    .filter(Boolean);
}
