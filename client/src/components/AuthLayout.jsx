import { Link } from "react-router-dom";
import { CheckCircle2, Radar } from "lucide-react";

const points = [
  "Track every application stage without a spreadsheet.",
  "Keep the posting link, location, and notes together.",
  "See what needs a follow-up at a glance.",
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.35),transparent_55%)]"
          aria-hidden="true"
        />
        <Link to="/" className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600">
            <Radar className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Job Radar</span>
        </Link>

        <div className="relative max-w-md">
          <p className="text-sm font-medium text-indigo-300">Your internship radar</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight">
            One calm place for every role you are chasing.
          </h2>
          <ul className="mt-8 space-y-4">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-slate-300">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400"
                  aria-hidden="true"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-500">
          Human in control. No auto-applying.
        </p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-600 text-white">
              <Radar className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight">Job Radar</span>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">{subtitle}</p>

          <div className="mt-8">{children}</div>
          {footer}
        </div>
      </main>
    </div>
  );
}
