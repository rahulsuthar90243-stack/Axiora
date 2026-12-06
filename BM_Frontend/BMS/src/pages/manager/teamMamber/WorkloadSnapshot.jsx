import { useMemo } from "react";

export default function WorkloadSnapshot({ members, openTasks }) {
  const busiestMembers = useMemo(
    () =>
      [...members]
        .sort((a, b) => b.openTasks - a.openTasks || a.name.localeCompare(b.name))
        .slice(0, 4),
    [members],
  );
  const maxTasks = Math.max(...busiestMembers.map((member) => member.openTasks), 1);
  const visibleTasks = busiestMembers.reduce(
    (total, member) => total + member.openTasks,
    0,
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <header>
        <h2 className="text-sm font-semibold text-slate-800">Workload snapshot</h2>
        <p className="mt-1 text-xs text-slate-500">
          Open tasks · members on this page
        </p>
      </header>

      {busiestMembers.length ? (
        <ul className="mt-5 space-y-5">
          {busiestMembers.map((member) => (
            <li key={member.id}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="truncate text-xs text-slate-600">{member.name}</span>
                <span className="shrink-0 text-xs font-medium text-slate-700">
                  {member.openTasks}
                </span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={`${member.name} open tasks`}
                aria-valuenow={member.openTasks}
                aria-valuemin={0}
                aria-valuemax={maxTasks}
              >
                <div
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${(member.openTasks / maxTasks) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 rounded-lg bg-slate-50 px-3 py-4 text-xs text-slate-500">
          Workload will appear when team tasks are assigned.
        </p>
      )}

      <p className="mt-4 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
        {visibleTasks} of {openTasks} open tasks · {busiestMembers.length} of{" "}
        {members.length} members
      </p>
    </section>
  );
}
