export default function UpcomingDeadlines({ deadlines }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">
          Upcoming Deadlines
        </h2>
        <span className="text-xs font-medium text-blue-600">
          {deadlines.length} this week
        </span>
      </header>

      {deadlines.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center text-xs text-slate-400">
          No upcoming deadlines this week
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {deadlines.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-800">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">{item.status}</p>
              </div>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${item.badgeClass}`}
              >
                {item.dueLabel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
