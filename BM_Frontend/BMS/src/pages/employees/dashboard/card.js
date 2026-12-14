import { createElement } from "react";
import { CheckCircle, Clock3, ListTodo, Ticket } from "lucide-react";
import Card from "../../../components/Card.jsx";

export default function EmployeeDashboardCards({ stats, loading, error }) {
  const completedChange = stats
    ? stats.completedThisWeek - stats.completedLastWeek
    : 0;
  const cards = [
    {
      id: "open-tasks",
      label: "My open tasks",
      value: stats?.openTasks ?? "—",
      detail: stats?.overdueTasks
        ? `${stats.overdueTasks} overdue`
        : "No overdue tasks",
      detailClassName: stats?.overdueTasks ? "text-red-600" : "text-slate-500",
      icon: ListTodo,
      iconClassName: "text-blue-700",
      iconBackgroundClassName: "bg-blue-100",
    },
    {
      id: "completed-this-week",
      label: "Completed this week",
      value: stats?.completedThisWeek ?? "—",
      detail: `${completedChange >= 0 ? "+" : "-"}${Math.abs(completedChange)} vs. last week`,
      detailClassName: "text-emerald-700",
      icon: CheckCircle,
      iconClassName: "text-emerald-700",
      iconBackgroundClassName: "bg-emerald-100",
    },
    {
      id: "hours-logged",
      label: "Hours logged",
      value: "—",
      detail: "No time log data available",
      detailClassName: "text-slate-500",
      icon: Clock3,
      iconClassName: "text-violet-700",
      iconBackgroundClassName: "bg-violet-100",
    },
    {
      id: "assigned-tickets",
      label: "Assigned tickets",
      value: stats?.openTickets ?? "—",
      detail: stats?.slaText ?? "Loading ticket status",
      detailClassName: stats?.slaClassName ?? "text-slate-500",
      icon: Ticket,
      iconClassName: "text-pink-700",
      iconBackgroundClassName: "bg-pink-100",
    },
  ];

  return createElement(
    "div",
    {
      className:
        "grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3",
    },
    cards.map((card) => {
      const Icon = card.icon;
      return createElement(
        Card,
        { key: card.id, className: "h-[96px] !p-3" },
        createElement(
          "div",
          { className: "flex items-center justify-between gap-2" },
          createElement(
            "h2",
            { className: "truncate text-xs font-medium text-slate-800" },
            card.label,
          ),
          createElement(
            "span",
            {
              className: `flex size-7 shrink-0 items-center justify-center rounded-md ${card.iconBackgroundClassName}`,
            },
            createElement(Icon, {
              "aria-hidden": true,
              className: `size-4 ${card.iconClassName}`,
            }),
          ),
        ),
        createElement(
          "div",
          {
            className:
              "mt-2 flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1",
          },
          createElement(
            "p",
            {
              className:
                "text-2xl font-semibold leading-none tracking-tight text-slate-950",
            },
            loading || (error && card.id !== "hours-logged")
              ? "—"
              : card.value,
          ),
          createElement(
            "p",
            { className: `text-[11px] ${card.detailClassName}` },
            loading
              ? "Loading..."
              : error && card.id !== "hours-logged"
                ? "Unavailable"
                : card.detail,
          ),
        ),
      );
    }),
  );
}