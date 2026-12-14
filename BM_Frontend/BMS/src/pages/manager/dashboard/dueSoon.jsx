const PRIORITY_STYLES = {
  Critical: "bg-red-50 text-red-600",
  High: "bg-amber-50 text-amber-700",
  Medium: "bg-violet-50 text-violet-600",
  Low: "bg-slate-100 text-slate-500",
};

const AVATAR_STYLES = {
  green: "bg-emerald-100 text-emerald-700",
  teal: "bg-teal-100 text-teal-700",
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-violet-100 text-violet-700",
};

const DEFAULT_TASKS = [
  { title: "Q3 Report Finalization", assignee: "Priya", initials: "PN", color: "teal", priority: "Critical", due: "Sep 25" },
  { title: "API Integration Review", assignee: "Marcus", initials: "MW", color: "green", priority: "High", due: "Sep 26" },
  { title: "Customer Onboarding Flow", assignee: "Sarah", initials: "SC", color: "blue", priority: "Medium", due: "Sep 28" },
  { title: "Database Schema Migration", assignee: "James", initials: "JH", color: "blue", priority: "High", due: "Oct 01" },
];

function CalendarIcon() {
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
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </svg>
  );
}

export default function DueSoon({
  tasks = DEFAULT_TASKS,
  title = "Due soon",
  subtitle = "Your team’s next deadlines",
  linkLabel = "Open task board",
  onOpenBoard,
}) {
  return (
    <section
      className="flex h-full w-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      style={{ fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
          {tasks.length} upcoming
        </span>
      </header>

      {tasks.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-10 text-xs text-slate-400">
          No upcoming deadlines
        </div>
      ) : (
        <ul className="mt-4 flex-1">
          {tasks.map((t, i) => (
            <li
              key={t.title}
              className={`py-3.5 ${i < tasks.length - 1 ? "border-b border-slate-100" : ""}`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm font-medium text-slate-900">{t.title}</p>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    PRIORITY_STYLES[t.priority] || PRIORITY_STYLES.Low
                  }`}
                >
                  {t.priority}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold ${
                      AVATAR_STYLES[t.color] || AVATAR_STYLES.blue
                    }`}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </span>
                  <span className="text-xs text-slate-400">{t.assignee}</span>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="text-slate-400">
                    <CalendarIcon />
                  </span>
                  {t.due}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onOpenBoard}
          className="cursor-pointer rounded text-xs font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          {linkLabel} →
        </button>
      </div>
    </section>
  );
}