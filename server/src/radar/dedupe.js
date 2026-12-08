const normalise = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function sourceKey(posting) {
  return `${posting.source}:${posting.externalId}`;
}

export function matchKey(posting) {
  return [posting.company, posting.title, posting.location].map(normalise).join("|");
}

/**
 * Two passes:
 *  1. source + externalId (the same board job seen twice)
 *  2. normalised company + title + location (the same role on two boards)
 */
export function dedupePostings(incoming, existing = []) {
  const seenSource = new Set(existing.map(sourceKey));
  const seenMatch = new Set(existing.map(matchKey));
  const unique = [];
  const duplicates = [];

  for (const posting of incoming) {
    const bySource = sourceKey(posting);
    const byMatch = matchKey(posting);

    if (seenSource.has(bySource)) {
      duplicates.push({ posting, reason: "source" });
      continue;
    }
    if (seenMatch.has(byMatch)) {
      duplicates.push({ posting, reason: "match" });
      continue;
    }

    seenSource.add(bySource);
    seenMatch.add(byMatch);
    unique.push(posting);
  }

  return { unique, duplicates };
}
