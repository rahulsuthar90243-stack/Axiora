const AVATAR_STYLES = {
  green: "bg-emerald-100 text-emerald-700",
  teal: "bg-teal-100 text-teal-700",
  blue: "bg-blue-100 text-blue-700",
  purple: "bg-violet-100 text-violet-700",
};

const DEFAULT_MEMBERS = [
  { name: "Marcus Webb", role: "Full-stack Dev", tasks: 8, color: "green" },
  { name: "Priya Nair", role: "Data Analyst", tasks: 5, color: "teal" },
  { name: "James Holloway", role: "Backend Dev", tasks: 11, color: "blue" },
  { name: "Aisha Okonkwo", role: "QA Engineer", tasks: 7, color: "purple" },
];

const initials = (name) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function TeamWorkload({
  members = DEFAULT_MEMBERS,
  title = "Team workload",
  subtitle = "Open tasks by team member",
  totalMembers = 12,
  overloadThreshold = 10, // tasks above this turn amber
  onViewAll,
}) {
  // Bars are scaled relative to the busiest person
  const max = Math.max(...members.map((m) => m.tasks), 1);

  return (
    <section
      className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      style={{ fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}
    >
      <header className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
        >
          View all {totalMembers} →
        </button>
      </header>

      <ul className="mt-5 space-y-4">
        {members.map((m) => {
          const overloaded = m.tasks > overloadThreshold;
          return (
            <li key={m.name} className="flex items-center gap-4">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                  AVATAR_STYLES[m.color] || AVATAR_STYLES.blue
                }`}
                aria-hidden="true"
              >
                {initials(m.name)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-medium text-slate-900">{m.name}</p>
                <p className="mt-0.5 truncate text-sm text-slate-400">{m.role}</p>
              </div>

              <div className="w-[120px] shrink-0">
                <p
                  className={`text-right text-sm ${
                    overloaded ? "font-medium text-amber-600" : "text-slate-500"
                  }`}
                >
                  {m.tasks} tasks
                </p>
                <div
                  className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={m.tasks}
                  aria-valuemin={0}
                  aria-valuemax={max}
                  aria-label={`${m.name} open tasks`}
                >
                  <div
                    className={`h-full rounded-full ${overloaded ? "bg-amber-400" : "bg-blue-300"}`}
                    style={{ width: `${(m.tasks / max) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}