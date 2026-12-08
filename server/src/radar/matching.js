import { monthlyStipend } from "./filters.js";

// Weights follow AGENTS.md section 9. Each rule is deterministic and explainable.
export const SCORE_WEIGHTS = {
  skills: 35,
  role: 15,
  freshness: 15,
  location: 10,
  stipend: 10,
  company: 15,
};

const COMPANY_SCORE = { startup: 15, "mid-size": 12, mnc: 10 };

function freshness(days) {
  if (days === null) return 0;
  if (days <= 7) return 15;
  if (days <= 14) return 12;
  if (days <= 30) return 8;
  if (days <= 60) return 4;
  return 0;
}

export function scoreBand(score) {
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  return "low";
}

/** Cold, reproducible scoring: same posting + profile => same score. */
export function scorePosting(posting, profile = {}, companyMeta = {}, now = new Date()) {
  const title = String(posting.title ?? "");
  const text = `${title} ${String(posting.description ?? "")}`.toLowerCase();
  const location = String(posting.location ?? "").toLowerCase();

  const skills = (profile.skills ?? []).map((skill) => skill.toLowerCase());
  const matchedSkills = skills.filter((skill) => text.includes(skill));
  const missingSkills = skills.filter((skill) => !text.includes(skill));
  const skillsScore = Math.min(
    SCORE_WEIGHTS.skills,
    matchedSkills.length * 7
  );

  const roleMatched = (profile.roles ?? []).some((role) =>
    title.toLowerCase().includes(role.toLowerCase())
  );

  let daysSincePosted = null;
  if (posting.postedAt) {
    const postedAt = new Date(posting.postedAt);
    if (!Number.isNaN(postedAt.getTime())) {
      daysSincePosted = Math.max(
        0,
        Math.floor((now.getTime() - postedAt.getTime()) / 86_400_000)
      );
    }
  }

  let locationScore = 0;
  let locationReason = "miss";
  if (posting.remote) {
    locationScore = SCORE_WEIGHTS.location;
    locationReason = "remote";
  } else if (!profile.locations?.length) {
    locationScore = SCORE_WEIGHTS.location / 2;
    locationReason = "no_preference";
  } else if (profile.locations.some((place) => location.includes(place.toLowerCase()))) {
    locationScore = SCORE_WEIGHTS.location;
    locationReason = "matched";
  }

  const monthly = posting.stipendText ? monthlyStipend(posting.stipendText) : null;
  let stipendScore = SCORE_WEIGHTS.stipend / 2;
  if (monthly !== null && profile.minStipendPerMonth) {
    stipendScore =
      monthly >= profile.minStipendPerMonth ? SCORE_WEIGHTS.stipend : 0;
  }

  const companyScore =
    COMPANY_SCORE[companyMeta.companyType] ?? Math.round(SCORE_WEIGHTS.company / 2);

  const breakdown = {
    skills: {
      score: skillsScore,
      max: SCORE_WEIGHTS.skills,
      matched: matchedSkills,
      missing: missingSkills,
    },
    role: { score: roleMatched ? SCORE_WEIGHTS.role : 0, max: SCORE_WEIGHTS.role },
    freshness: {
      score: freshness(daysSincePosted),
      max: SCORE_WEIGHTS.freshness,
      daysSincePosted,
    },
    location: {
      score: locationScore,
      max: SCORE_WEIGHTS.location,
      reason: locationReason,
    },
    stipend: { score: stipendScore, max: SCORE_WEIGHTS.stipend, monthly },
    company: {
      score: companyScore,
      max: SCORE_WEIGHTS.company,
      type: companyMeta.companyType ?? null,
    },
  };

  const score = Object.values(breakdown).reduce(
    (total, part) => total + part.score,
    0
  );
  breakdown.band = scoreBand(score);

  return { score, breakdown };
}
