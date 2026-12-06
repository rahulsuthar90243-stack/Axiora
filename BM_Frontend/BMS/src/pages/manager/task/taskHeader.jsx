import {
  Bell,
  CalendarDays,
  FileText,
  Folder,
  Plus,
} from "lucide-react";
import Card from "../../../components/Card.jsx";

const defaultStats = {
  activeTasks: 24,
  activeProjects: 3,
  dueThisWeek: 8,
  dueDateRange: "Dec 6–12, 2026",
  overdue: 3,
  awaitingReview: 4,
};

const taskCards = [
  {
    id: "active-tasks",
    label: "Active tasks",
    icon: FileText,
    value: "activeTasks",
    caption: (stats) => `Across ${stats.activeProjects} projects`,
    valueClassName: "text-violet-600",
    iconClassName: "text-violet-600",
  },
  {
    id: "due-this-week",
    label: "Due this week",
    icon: CalendarDays,
    value: "dueThisWeek",
    caption: (stats) => stats.dueDateRange,
    valueClassName: "text-slate-900",
    iconClassName: "text-slate-900",
  },
  {
    id: "overdue",
    label: "Overdue",
    icon: Bell,
    value: "overdue",
    caption: () => "Needs your attention",
    valueClassName: "text-rose-600",
    iconClassName: "text-rose-600",
    captionClassName: "text-rose-600",
  },
  {
    id: "awaiting-review",
    label: "Awaiting review",
    icon: Folder,
    value: "awaitingReview",
    caption: () => "Ready for your approval",
    valueClassName: "text-violet-600",
    iconClassName: "text-violet-600",
  },
];

export default function TaskHeader({
  stats = defaultStats,
  onExport,
  onCreateTask,
}) {
  return (
    <section aria-labelledby="task-page-title" className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Team workspace
          </p>
          <h1
            id="task-page-title"
            className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-slate-900"
          >
            Tasks
          </h1>
          <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
            Plan the work, balance your team, and keep every deadline in sight.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <button
            type="button"
            onClick={onExport}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
          >
            <FileText aria-hidden="true" className="size-4 text-slate-500" />
            Export
          </button>
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 cursor-pointer"
          >
            <Plus aria-hidden="true" className="size-4" />
            Create task
          </button>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {taskCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.id} className="p-4 sm:p-4 lg:p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[11px] font-medium text-slate-500">
                  {card.label}
                </p>
                <Icon
                  aria-hidden="true"
                  className={`size-4 shrink-0 ${card.iconClassName}`}
                />
              </div>
              <div className="mt-3 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                <p
                  className={`text-2xl font-semibold leading-none tracking-tight ${card.valueClassName}`}
                >
                  {stats[card.value]}
                </p>
                <p
                  className={`truncate text-[10px] text-slate-500 ${card.captionClassName || ""}`}
                >
                  {card.caption(stats)}
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}