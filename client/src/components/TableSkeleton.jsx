export default function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-slate-100" aria-label="Loading roles" role="status">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-6 py-4">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-2/5 animate-pulse rounded bg-slate-200" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="hidden h-4 w-24 animate-pulse rounded bg-slate-100 sm:block" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
          <div className="hidden h-4 w-20 animate-pulse rounded bg-slate-100 md:block" />
        </div>
      ))}
      <span className="sr-only">Loading roles...</span>
    </div>
  );
}
