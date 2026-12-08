import { stripHtml, toPosting } from "../normalise.js";

export const source = "greenhouse";

export function buildUrl(boardToken) {
  return `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(
    boardToken
  )}/jobs?content=true`;
}

export function parse(payload, company) {
  const jobs = Array.isArray(payload?.jobs) ? payload.jobs : [];

  return jobs
    .map((job) =>
      toPosting({
        source,
        externalId: job.id,
        company: company || job.company_name,
        title: job.title,
        location: job.location?.name,
        url: job.absolute_url,
        postedAt: job.first_published || job.updated_at,
        description: stripHtml(job.content),
      })
    )
    .filter(Boolean);
}
