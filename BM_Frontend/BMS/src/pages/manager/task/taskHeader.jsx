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
  employeeView = false,
}) {
  return (
    <section
      aria-labelledby="task-page-title"
      className={employeeView ? "space-y-6" : "space-y-5"}
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p
            className={`font-semibold uppercase tracking-wide text-slate-500 ${
              employeeView ? "text-xs" : "text-[10px]"
            }`}
          >
            {employeeView ? "Your workspace" : "Team workspace"}
          </p>
          <h1
            id="task-page-title"
            className={`mt-1 font-semibold leading-tight tracking-tight text-slate-900 ${
              employeeView ? "text-3xl sm:text-4xl" : "text-[26px]"
            }`}
          >
            {employeeView ? "My tasks" : "Tasks"}
          </h1>
          <p
            className={`text-slate-500 ${
              employeeView
                ? "mt-2 text-sm sm:text-base"
                : "mt-1.5 text-xs sm:text-sm"
            }`}
          >
            {employeeView
              ? "Review assigned work or create a task for yourself."
              : "Plan the work, balance your team, and keep every deadline in sight."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          {!employeeView && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              <FileText aria-hidden="true" className="size-4 text-slate-500" />
              Export
            </button>
          )}
          <button
            type="button"
            onClick={onCreateTask}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Plus aria-hidden="true" className="size-4" />
            {employeeView ? "Create your task" : "Create task"}
          </button>
        </div>
      </header>

      <div
        className={`grid min-w-0 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 ${
          employeeView ? "gap-4" : "gap-3"
        }`}
      >
        {taskCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              className={
                employeeView
                  ? "min-h-[118px] p-5 sm:p-6"
                  : "p-4 sm:p-4 lg:p-4"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`truncate font-medium text-slate-500 ${
                    employeeView ? "text-sm" : "text-[11px]"
                  }`}
                >
                  {card.label}
                </p>
                <Icon
                  aria-hidden="true"
                  className={`${employeeView ? "size-5" : "size-4"} shrink-0 ${card.iconClassName}`}
                />
              </div>
              <div
                className={`flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 ${
                  employeeView ? "mt-4" : "mt-3"
                }`}
              >
                <p
                  className={`${employeeView ? "text-3xl" : "text-2xl"} font-semibold leading-none tracking-tight ${card.valueClassName}`}
                >
                  {stats[card.value]}
                </p>
                <p
                  className={`truncate text-slate-500 ${
                    employeeView ? "text-xs sm:text-sm" : "text-[10px]"
                  } ${card.captionClassName || ""}`}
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