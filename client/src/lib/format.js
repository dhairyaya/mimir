const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function formatDate(value) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}
