import { parseHttpUrl } from "../lib/validate.js";

const REMOTE_RE = /\b(remote|work from home|wfh|anywhere)\b/i;

const clean = (value, max) =>
  String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export function stripHtml(value) {
  return String(value ?? "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function toDate(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Canonical posting shape shared by every adapter. Returns null when a
 * required field is missing so a single bad job cannot break a whole board.
 */
export function toPosting(input) {
  const source = clean(input.source, 40);
  const externalId = clean(input.externalId, 200);
  const company = clean(input.company, 160);
  const title = clean(input.title, 240);
  const url = parseHttpUrl(input.url);

  if (!source || !externalId || !company || !title || !url) return null;

  const location = clean(input.location, 200);

  return {
    source,
    externalId,
    company,
    title,
    location,
    remote:
      Boolean(input.remote) ||
      REMOTE_RE.test(location) ||
      REMOTE_RE.test(title),
    stipendText: clean(input.stipendText, 200),
    postedAt: toDate(input.postedAt),
    url,
    description: clean(input.description, 8000),
  };
}
