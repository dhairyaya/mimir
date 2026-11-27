import { STATUSES, statusMeta } from "../lib/status.js";

export default function StatusSelect({ job, onChange, disabled }) {
  const meta = statusMeta(job.status);

  return (
    <select
      value={job.status}
      onChange={(event) => onChange(job, event.target.value)}
      disabled={disabled}
      aria-label={`Status for ${job.role} at ${job.company}`}
      className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 ${meta.badge}`}
    >
      {STATUSES.map((item) => (
        <option key={item.value} value={item.value}>
          {item.label}
        </option>
      ))}
    </select>
  );
}
