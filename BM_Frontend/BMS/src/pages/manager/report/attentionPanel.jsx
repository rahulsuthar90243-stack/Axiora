import { ArrowRight, ArrowLeftRight } from "lucide-react";

const cardClass =
  "flex flex-col rounded-lg border border-slate-300/70 bg-indigo-50/60 p-4";

function CardLink({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-auto inline-flex items-center gap-1.5 rounded text-left text-xs font-semibold text-blue-700  focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
    >
      {children}
      <ArrowRight size={14} strokeWidth={2} />
    </button>
  );
}

export default function AttentionPanel({
  data,
  onInspectDeadlines,
  onViewWorkload,
  onAction,
}) {
  const { alertCount, deadline, workload, actions } = data;

  return (
    <section className="w-full rounded-xl border border-slate-300/70 bg-white p-4 font-sans text-slate-900 sm:p-6">
      {/* Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-100">
            <span className="text-base font-extrabold leading-none text-red-700">!</span>
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-semibold leading-tight tracking-tight">
              What needs attention today?
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              High-priority risks, overdue tasks, and workload imbalances requiring manager action
            </p>
          </div>
        </div>
        <span className="shrink-0 self-start rounded-full bg-red-100 px-3 py-1 text-[10px] font-semibold text-red-800 sm:self-center">
          {alertCount} priority alerts
        </span>
      </header>

      {/* Cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Deadline risk */}
        <article className={cardClass}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-red-700">
            Deadline risk alerts
          </h3>
          <p className="mt-2 text-base font-semibold leading-snug">{deadline.headline}</p>
          <p className="mb-4 mt-1.5 text-xs leading-relaxed text-slate-600">{deadline.body}</p>
          <CardLink onClick={onInspectDeadlines}>{deadline.linkLabel}</CardLink>
        </article>

        {/* Workload imbalance */}
        <article className={cardClass}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-blue-700">
            Workload imbalance
          </h3>
          <p className="mt-2 text-base font-semibold leading-snug">{workload.headline}</p>
          <p className="mb-4 mt-1.5 text-xs leading-relaxed text-slate-600">{workload.body}</p>
          <CardLink onClick={onViewWorkload}>{workload.linkLabel}</CardLink>
        </article>

        {/* Manager actions */}
        <article className={cardClass}>
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
            Manager action suggestions
          </h3>
          <div className="mt-4 flex flex-col gap-2">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => onAction?.(action)}
                className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-xs font-semibold hover:border-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
              >
                <span>{action.label}</span>
                {action.icon === "swap" ? (
                  <ArrowLeftRight size={14} className="shrink-0 text-blue-700" />
                ) : (
                  <ArrowRight size={14} className="shrink-0 text-blue-700" />
                )}
              </button>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
