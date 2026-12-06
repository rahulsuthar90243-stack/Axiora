import { ArrowRight, ClipboardCheck, MessageSquareText } from "lucide-react";

function TeamAction({ icon: Icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-lg bg-slate-50 px-3 py-3 text-left transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-slate-700">{title}</span>
        <span className="mt-0.5 block truncate text-[10px] text-slate-400">
          {description}
        </span>
      </span>
      <ArrowRight
        className="size-3.5 shrink-0 text-slate-400 group-hover:text-blue-600"
        aria-hidden="true"
      />
    </button>
  );
}

export default function TeamActions({ onAssignTasks, onMessageTeam }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-slate-800">Team actions</h2>
      <div className="mt-3 space-y-2">
        <TeamAction
          icon={ClipboardCheck}
          title="Assign tasks"
          description="Review and distribute open work"
          onClick={onAssignTasks}
        />
        <TeamAction
          icon={MessageSquareText}
          title="Message team"
          description="Start a team conversation"
          onClick={onMessageTeam}
        />
      </div>
    </section>
  );
}
