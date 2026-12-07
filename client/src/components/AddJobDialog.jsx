import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { STATUSES } from "../lib/status.js";
import {
  COMPANY_TYPES,
  OUTCOMES,
  PERIODS,
  REFERRALS,
  RESUME_VERSIONS,
} from "../lib/jobMeta.js";
import TextField from "./TextField.jsx";

const EMPTY = {
  company: "",
  role: "",
  location: "",
  url: "",
  status: "new",
  source: "",
  companyType: "",
  companySize: "",
  resumeVersion: "",
  referral: "",
  postedAt: "",
  appliedAt: "",
  outcome: "",
  period: "",
};

const SELECT_CLASS =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

function SelectField({ id, label, value, onChange, options }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select id={id} value={value} onChange={onChange} className={SELECT_CLASS}>
        <option value="">Not set</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function validate(form) {
  const errors = {};
  if (!form.company.trim()) errors.company = "Company is required.";
  if (!form.role.trim()) errors.role = "Role is required.";

  if (form.url.trim()) {
    try {
      const url = new URL(form.url.trim());
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("bad protocol");
    } catch {
      errors.url = "Use a full http(s) link.";
    }
  }

  return errors;
}

export default function AddJobDialog({ open, onClose, onCreated }) {
  const dialogRef = useRef(null);
  const { token } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY);
    setErrors({});
    setServerError("");
    document.getElementById("company")?.focus();
  }, [open]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) {
      setErrors((current) => ({ ...current, [key]: undefined }));
    }
    if (serverError) setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    setSaving(true);
    setServerError("");

    try {
      const { job } = await api.createJob(token, {
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        url: form.url.trim(),
        source: form.source.trim(),
        companySize: form.companySize.trim(),
      });
      onCreated(job);
      toast.success("Role added to your pipeline.");
      onClose();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white p-0 text-slate-950 shadow-2xl backdrop:bg-slate-950/50"
    >
      <form onSubmit={handleSubmit} noValidate className="max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Add a role</h2>
            <p className="mt-1 text-sm text-slate-500">
              Track an internship or job you found.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              {serverError}
            </div>
          )}

          <TextField
            id="company"
            label="Company"
            value={form.company}
            onChange={(event) => update("company", event.target.value)}
            error={errors.company}
            placeholder="Acme Labs"
            maxLength={120}
          />

          <TextField
            id="role"
            label="Role"
            value={form.role}
            onChange={(event) => update("role", event.target.value)}
            error={errors.role}
            placeholder="Software Engineering Intern"
            maxLength={160}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="location"
              label="Location"
              value={form.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Remote / Bengaluru"
              maxLength={120}
            />

            <div>
              <label
                htmlFor="status"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Status
              </label>
              <select
                id="status"
                value={form.status}
                onChange={(event) => update("status", event.target.value)}
                className={SELECT_CLASS}
              >
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <TextField
            id="url"
            label="Posting link"
            type="url"
            value={form.url}
            onChange={(event) => update("url", event.target.value)}
            error={errors.url}
            hint="Optional, but useful later."
            placeholder="https://company.com/careers/role"
            maxLength={2048}
          />

          <details className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-slate-700">
              More details (optional)
            </summary>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="source"
                  label="Source"
                  value={form.source}
                  onChange={(event) => update("source", event.target.value)}
                  placeholder="Greenhouse, alert, referral"
                  maxLength={120}
                />
                <TextField
                  id="companySize"
                  label="Company size"
                  value={form.companySize}
                  onChange={(event) => update("companySize", event.target.value)}
                  placeholder="11-50"
                  maxLength={40}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="companyType"
                  label="Company type"
                  value={form.companyType}
                  onChange={(event) => update("companyType", event.target.value)}
                  options={COMPANY_TYPES}
                />
                <SelectField
                  id="referral"
                  label="How you reached them"
                  value={form.referral}
                  onChange={(event) => update("referral", event.target.value)}
                  options={REFERRALS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  id="resumeVersion"
                  label="Resume version"
                  value={form.resumeVersion}
                  onChange={(event) => update("resumeVersion", event.target.value)}
                  options={RESUME_VERSIONS}
                />
                <SelectField
                  id="period"
                  label="Period"
                  value={form.period}
                  onChange={(event) => update("period", event.target.value)}
                  options={PERIODS}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  id="postedAt"
                  label="Posted on"
                  type="date"
                  value={form.postedAt}
                  onChange={(event) => update("postedAt", event.target.value)}
                />
                <TextField
                  id="appliedAt"
                  label="Applied on"
                  type="date"
                  value={form.appliedAt}
                  onChange={(event) => update("appliedAt", event.target.value)}
                />
              </div>

              <SelectField
                id="outcome"
                label="Outcome"
                value={form.outcome}
                onChange={(event) => update("outcome", event.target.value)}
                options={OUTCOMES}
              />
            </div>
          </details>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-wait disabled:opacity-70"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? "Adding..." : "Add role"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
