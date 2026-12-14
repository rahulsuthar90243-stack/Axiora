const STATUS_STYLES = {
  "On track": { badge: "bg-emerald-50 text-emerald-700", bar: "bg-emerald-600" },
  "At risk": { badge: "bg-amber-50 text-amber-700", bar: "bg-amber-600" },
  Delayed: { badge: "bg-red-50 text-red-600", bar: "bg-red-500" },
};

const DEFAULT_PROJECTS = [
  { name: "Platform v3 Launch", done: 34, total: 50, status: "On track", due: "Oct 30", team: 4 },
  { name: "CX Redesign", done: 21, total: 50, status: "At risk", due: "Oct 15", team: 3 },
  { name: "Analytics Module", done: 34, total: 40, status: "On track", due: "Oct 08", team: 2 },
  { name: "Mobile Launch", done: 12, total: 41, status: "Delayed", due: "Nov 15", team: 5 },
];

function TeamIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
      <path d="M18 14.3c2.2.7 3.5 2.6 3.5 5.7" />
    </svg>
  );
}

export default function MyProjects({
  projects = DEFAULT_PROJECTS,
  title = "My projects",
  totalActive = 8,
  footerNote = "All dates in 2026",
  onViewAll,
}) {
  const grid = "grid grid-cols-[2.2fr_1fr_1.6fr_0.9fr_0.6fr] items-center gap-4";

  return (
    <section
      className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      style={{ fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <button
          type="button"
          onClick={onViewAll}
          className="cursor-pointer rounded text-xs font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          View all projects →
        </button>
      </header>

      <div className="flex-1 overflow-x-auto">
        <div className="min-w-[540px]">
          {/* Column labels */}
          <div className={`${grid} bg-slate-50 px-6 py-2.5 text-[11px] font-medium text-slate-400`}>
            <span>PROJECT</span>
            <span>STATUS</span>
            <span>PROGRESS</span>
            <span>DUE DATE</span>
            <span>TEAM</span>
          </div>

          {/* Rows */}
          {projects.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-400">
              No active projects found
            </div>
          ) : (
            <ul>
              {projects.map((p) => {
                const pct = Math.round((p.done / p.total) * 100);
                const s = STATUS_STYLES[p.status] || STATUS_STYLES["On track"];
                return (
                  <li key={p.name} className={`${grid} border-b border-slate-100 px-6 py-4`}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{p.name}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {p.done} of {p.total} tasks
                      </p>
                    </div>

                    <div>
                      <span className={`inline-block rounded px-2 py-1 text-[11px] font-medium ${s.badge}`}>
                        {p.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${p.name} progress`}
                      >
                        <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right text-xs text-slate-500">{pct}%</span>
                    </div>

                    <span className="text-xs text-slate-600">{p.due}</span>

                    <span className="flex items-center gap-1.5 text-xs text-slate-500">
                      <TeamIcon />
                      {p.team}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto flex items-center justify-between border-t border-slate-100 px-6 py-4 text-[11px] text-slate-400">
        <span>
          Showing {projects.length} of {totalActive} active projects
        </span>
        <span>{footerNote}</span>
      </footer>
    </section>
  );
}