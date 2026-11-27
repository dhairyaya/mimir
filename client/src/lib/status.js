export const STATUSES = [
  {
    value: "new",
    label: "New",
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
  },
  {
    value: "shortlisted",
    label: "Shortlisted",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  {
    value: "applied",
    label: "Applied",
    badge: "border-indigo-200 bg-indigo-50 text-indigo-700",
    dot: "bg-indigo-500",
  },
  {
    value: "rejected",
    label: "Rejected",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  {
    value: "offer",
    label: "Offer",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
];

export const statusMeta = (value) =>
  STATUSES.find((status) => status.value === value) ?? STATUSES[0];
