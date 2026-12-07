export const COMPANY_TYPES = [
  { value: "startup", label: "Startup" },
  { value: "mid-size", label: "Mid-size" },
  { value: "mnc", label: "MNC" },
];

export const RESUME_VERSIONS = [
  { value: "A", label: "Resume A" },
  { value: "B", label: "Resume B" },
  { value: "C", label: "Resume C" },
];

export const REFERRALS = [
  { value: "referral", label: "Referral" },
  { value: "cold", label: "Cold" },
];

export const OUTCOMES = [
  { value: "no_response", label: "No response" },
  { value: "viewed", label: "Viewed" },
  { value: "replied", label: "Replied" },
  { value: "interview", label: "Interview" },
  { value: "rejected", label: "Rejected" },
  { value: "offer", label: "Offer" },
];

export const PERIODS = [
  { value: "baseline", label: "Baseline" },
  { value: "app_assisted", label: "App-assisted" },
];

export const labelFor = (options, value) =>
  options.find((option) => option.value === value)?.label ?? "";
