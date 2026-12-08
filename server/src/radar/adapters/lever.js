import { stripHtml, toPosting } from "../normalise.js";

export const source = "lever";

export function buildUrl(boardToken) {
  return `https://api.lever.co/v0/postings/${encodeURIComponent(
    boardToken
  )}?mode=json&limit=200`;
}

function stipendText(salaryRange) {
  if (!salaryRange?.min && !salaryRange?.max) return "";
  const currency = salaryRange.currency || "";
  const range = [salaryRange.min, salaryRange.max].filter(Boolean).join("-");
  return `${currency} ${range} ${salaryRange.interval || ""}`.trim();
}

export function parse(payload, company) {
  const jobs = Array.isArray(payload) ? payload : [];

  return jobs
    .map((job) =>
      toPosting({
        source,
        externalId: job.id,
        company,
        title: job.text,
        location: job.categories?.location,
        remote: job.workplaceType === "remote",
        stipendText: stipendText(job.salaryRange),
        postedAt: job.createdAt,
        url: job.hostedUrl || job.applyUrl,
        description: job.descriptionPlain || stripHtml(job.description),
      })
    )
    .filter(Boolean);
}
