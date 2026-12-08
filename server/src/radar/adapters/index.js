import * as ashby from "./ashby.js";
import * as greenhouse from "./greenhouse.js";
import * as lever from "./lever.js";

/**
 * SourceAdapter interface: every adapter exposes
 *   source     provider id used on Posting.source
 *   buildUrl   (boardToken) => public JSON endpoint
 *   parse      (payload, companyName) => canonical postings
 */
export const ADAPTERS = { greenhouse, lever, ashby };

export function getAdapter(ats) {
  const adapter = ADAPTERS[ats];
  if (!adapter) {
    throw new Error(
      `Unknown ATS "${ats}". Use one of: ${Object.keys(ADAPTERS).join(", ")}.`
    );
  }
  return adapter;
}
