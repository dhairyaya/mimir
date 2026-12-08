const GRADUATION_RE = /(?:graduat\w*|class of|batch of)([^.\n]{0,60})/gi;
const INTERN_RE = /\bintern(ship)?\b/i;

function roleMatches(title, roles) {
  return roles.some((role) => {
    const phrase = role.toLowerCase().trim();
    if (!phrase) return false;
    if (title.includes(phrase)) return true;

    // "Software Engineer, Intern" still matches "software engineering intern":
    // any internship title containing the role's leading word counts.
    const head = phrase.split(/\s+/)[0];
    return head.length > 2 && INTERN_RE.test(title) && title.includes(head);
  });
}


export function monthlyStipend(text) {
  const match = String(text ?? "").match(/(?:₹|rs\.?|inr|\$|usd)?\s*([\d,.]+)\s*(k)?/i);
  if (!match) return null;

  let amount = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(amount)) return null;
  if (match[2]) amount *= 1000;

  const unit = String(text);
  if (/(year|annum|annual)/i.test(unit)) amount /= 12;
  else if (/week/i.test(unit)) amount *= 4;
  else if (/(hour|hr\b)/i.test(unit)) amount *= 160;

  return Math.round(amount);
}

export function graduationYears(text) {
  const years = [];
  for (const phrase of String(text ?? "").matchAll(GRADUATION_RE)) {
    for (const year of phrase[1].matchAll(/20\d{2}/g)) {
      years.push(Number(year[0]));
    }
  }
  return years;
}

/**
 * Hard filters from profile.json. Returns every reason a posting failed so a
 * filtered job can be explained, never silently dropped.
 */
export function passesFilters(posting, profile = {}) {
  const reasons = [];
  const title = String(posting.title ?? "").toLowerCase();
  const text = `${title} ${String(posting.description ?? "").toLowerCase()}`;
  const location = String(posting.location ?? "").toLowerCase();

  if (profile.roles?.length && !roleMatches(title, profile.roles)) {
    reasons.push("role");
  }

  if (
    profile.locations?.length &&
    !posting.remote &&
    !profile.locations.some((place) => location.includes(place.toLowerCase()))
  ) {
    reasons.push("location");
  }

  const years = graduationYears(text);
  if (years.length && profile.graduationYear && !years.includes(profile.graduationYear)) {
    reasons.push("graduation_year");
  }

  if (profile.minStipendPerMonth && posting.stipendText) {
    const monthly = monthlyStipend(posting.stipendText);
    if (monthly !== null && monthly < profile.minStipendPerMonth) {
      reasons.push("stipend");
    }
  }

  return { pass: reasons.length === 0, reasons };
}
