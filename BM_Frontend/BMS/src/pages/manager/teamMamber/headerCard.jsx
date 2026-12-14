import { Users, ClipboardCheck, BarChart3, UserPlus } from "lucide-react";

function StatCard({ label, value, caption, icon: Icon }) {
  return (
    <article className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span className="text-2xl font-semibold leading-none tracking-tight text-slate-900">
            {value}
          </span>
          <span className="truncate text-xs text-slate-400">{caption}</span>
        </div>
      </div>
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"
        aria-hidden="true"
      >
        <Icon size={18} strokeWidth={1.75} />
      </div>
    </article>
  );
}

export default function TeamMembersHeader({
  memberCount = 12,
  openTasks = 47,
  loading = false,
  onInvite = () => {},
}) {
  const tasksPerMember = loading
    ? "—"
    : memberCount > 0
      ? (openTasks / memberCount).toFixed(1)
      : "0.0";

  return (
    <section
      className="space-y-5"
      style={{ fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Team members
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your people, review workloads, and keep work moving.
          </p>
        </div>

        <button
          type="button"
          onClick={onInvite}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <UserPlus size={16} strokeWidth={1.75} />
          Invite member
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        <StatCard
          label="Team members"
          value={loading ? "—" : memberCount}
          caption="Across your team"
          icon={Users}
        />
        <StatCard
          label="Open tasks"
          value={loading ? "—" : openTasks}
          caption="Assigned to your team"
          icon={ClipboardCheck}
        />
        <StatCard
          label="Tasks per member"
          value={tasksPerMember}
          caption="Team average · open tasks"
          icon={BarChart3}
        />
      </div>
    </section>
  );
}