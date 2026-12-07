import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  BriefcaseBusiness,
  ExternalLink,
  Inbox,
  Plus,
  SearchX,
  Send,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { statusMeta } from "../lib/status.js";
import {
  COMPANY_TYPES,
  OUTCOMES,
  PERIODS,
  REFERRALS,
  labelFor,
} from "../lib/jobMeta.js";
import { formatDate } from "../lib/format.js";
import TableSkeleton from "../components/TableSkeleton.jsx";
import StatusSelect from "../components/StatusSelect.jsx";
import AddJobDialog from "../components/AddJobDialog.jsx";

function StatCard({ label, value, icon: Icon, tone, loading, unavailable }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      {loading ? (
        <div className="mt-3 h-8 w-12 animate-pulse rounded bg-slate-200" />
      ) : (
        <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-slate-950">
          {unavailable ? "—" : value}
        </p>
      )}
    </div>
  );
}

function EmptyState({ hasFilters, onAdd, onClear }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-indigo-50 text-indigo-600">
        {hasFilters ? (
          <SearchX className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Inbox className="h-5 w-5" aria-hidden="true" />
        )}
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-950">
        {hasFilters ? "No roles match these filters" : "No roles yet"}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {hasFilters
          ? "Try a different search or status."
          : "Add the first internship you are tracking. One role is enough to start."}
      </p>
      {hasFilters ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Clear filters
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add your first role
        </button>
      )}
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-rose-50 text-rose-600">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-slate-950">
        Could not load your pipeline
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        Try again
      </button>
    </div>
  );
}

export default function Dashboard() {
  const { search, status, setSearch, setStatus } = useOutletContext();
  const { token, user } = useAuth();
  const toast = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.listJobs(token);
      setJobs(data.jobs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const stats = useMemo(() => {
    const count = (value) => jobs.filter((job) => job.status === value).length;
    return [
      {
        label: "Total roles",
        value: jobs.length,
        icon: BriefcaseBusiness,
        tone: "bg-indigo-50 text-indigo-600",
      },
      {
        label: "Shortlisted",
        value: count("shortlisted"),
        icon: Target,
        tone: "bg-emerald-50 text-emerald-600",
      },
      {
        label: "Applied",
        value: count("applied"),
        icon: Send,
        tone: "bg-indigo-50 text-indigo-600",
      },
      {
        label: "Offers",
        value: count("offer"),
        icon: Sparkles,
        tone: "bg-amber-50 text-amber-600",
      },
    ];
  }, [jobs]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = status === "all" || job.status === status;
      const matchesQuery =
        !query ||
        [job.company, job.role, job.location].some((value) =>
          (value || "").toLowerCase().includes(query)
        );
      return matchesStatus && matchesQuery;
    });
  }, [jobs, search, status]);

  const hasFilters = search.trim() !== "" || status !== "all";

  async function changeStatus(job, nextStatus) {
    if (job.status === nextStatus) return;
    const previous = job.status;
    setUpdatingId(job._id);
    setJobs((current) =>
      current.map((item) =>
        item._id === job._id ? { ...item, status: nextStatus } : item
      )
    );

    try {
      await api.updateJob(token, job._id, { status: nextStatus });
      toast.success(`Moved to ${statusMeta(nextStatus).label}.`);
    } catch (err) {
      setJobs((current) =>
        current.map((item) =>
          item._id === job._id ? { ...item, status: previous } : item
        )
      );
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function remove(job) {
    if (!window.confirm(`Remove ${job.role} at ${job.company}?`)) return;

    try {
      await api.deleteJob(token, job._id);
      setJobs((current) => current.filter((item) => item._id !== job._id));
      toast.success("Role removed.");
    } catch (err) {
      toast.error(err.message);
    }
  }

  function clearFilters() {
    setSearch("");
    setStatus("all");
  }

  const firstName = user?.name?.split(/\s+/)[0];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Welcome back{firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every role you are tracking, in one honest pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add role
        </button>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => (
          <StatCard
            key={card.label}
            {...card}
            loading={loading}
            unavailable={Boolean(error)}
          />
        ))}
      </div>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-slate-950">
              Pipeline
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {loading
                ? "Loading roles..."
                : error
                  ? "Could not load roles"
                  : `${filtered.length} of ${jobs.length} role${
                      jobs.length === 1 ? "" : "s"
                    }`}
            </p>
          </div>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            hasFilters={hasFilters}
            onAdd={() => setDialogOpen(true)}
            onClear={clearFilters}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full text-left text-sm">
              <caption className="sr-only">Roles in your pipeline</caption>
              <thead className="bg-slate-50/70 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Role
                  </th>
                  <th scope="col" className="hidden px-6 py-3 sm:table-cell">
                    Location
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Status
                  </th>
                  <th scope="col" className="hidden px-6 py-3 md:table-cell">
                    Added
                  </th>
                  <th scope="col" className="hidden px-6 py-3 lg:table-cell">
                    Hours to apply
                  </th>
                  <th scope="col" className="px-6 py-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((job) => {
                  const meta = [
                    labelFor(COMPANY_TYPES, job.companyType),
                    job.companySize,
                    job.source,
                    labelFor(REFERRALS, job.referral),
                    job.resumeVersion ? `Resume ${job.resumeVersion}` : "",
                    labelFor(PERIODS, job.period),
                    labelFor(OUTCOMES, job.outcome),
                  ].filter(Boolean);

                  return (
                    <tr key={job._id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-950">{job.role}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{job.company}</p>
                        {meta.length > 0 && (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {meta.join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="hidden px-6 py-4 text-slate-600 sm:table-cell">
                        {job.location || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <StatusSelect
                          job={job}
                          onChange={changeStatus}
                          disabled={updatingId === job._id}
                        />
                      </td>
                      <td className="hidden px-6 py-4 text-xs tabular-nums text-slate-500 md:table-cell">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="hidden px-6 py-4 text-xs tabular-nums text-slate-500 lg:table-cell">
                        {job.hoursSincePosting != null
                          ? `${job.hoursSincePosting} h`
                          : ""}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {job.url && (
                            <a
                              href={job.url}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                              aria-label={`Open ${job.company} posting`}
                            >
                              <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => remove(job)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${job.role} at ${job.company}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AddJobDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={(job) => setJobs((current) => [job, ...current])}
      />
    </>
  );
}
