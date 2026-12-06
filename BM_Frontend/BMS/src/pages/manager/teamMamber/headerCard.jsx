import { Users, ClipboardCheck, BarChart3, UserPlus } from "lucide-react";

function StatCard({ label, value, caption, icon: Icon }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-[18px] py-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div>
        <p className="text-[13px] text-slate-500">{label}</p>
        <div className="mt-1 flex items-baseline gap-3">
          <span className="text-[28px] font-semibold leading-none tracking-tight text-slate-900">
            {value}
          </span>
          <span className="text-[11px] text-slate-500">{caption}</span>
        </div>
      </div>
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eef2fb] text-slate-600"
        aria-hidden="true"
      >
        <Icon size={18} strokeWidth={1.75} />
      </div>
    </div>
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
      className=" p-1"
      style={{ fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-slate-900">
            Team members
          </h1>
          <p className="mt-2 text-[13px] text-slate-500">
            Manage your people, review workloads, and keep work moving.
          </p>
        </div>

        <button
          type="button"
          onClick={onInvite}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          <UserPlus size={16} strokeWidth={1.75} />
          Invite member
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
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