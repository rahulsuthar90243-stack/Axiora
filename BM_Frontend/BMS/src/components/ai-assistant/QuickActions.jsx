import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Ticket, Users, Wallet } from "lucide-react";

const actions = [
  {
    label: "Projects",
    description: "Keep work on track",
    icon: BriefcaseBusiness,
    iconClass: "bg-violet-50 text-violet-600",
  },
  {
    label: "Tickets",
    description: "Find what needs you",
    icon: Ticket,
    iconClass: "bg-blue-50 text-blue-600",
  },
  {
    label: "Employees",
    description: "Meet your team",
    icon: Users,
    iconClass: "bg-orange-50 text-orange-600",
  },
  {
    label: "Finance",
    description: "See the big picture",
    icon: Wallet,
    iconClass: "bg-emerald-50 text-emerald-600",
  },
];

export default function QuickActions({ onSelect }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
        <CalendarDays className="h-3 w-3" aria-hidden="true" />
        Explore your workspace
      </div>
      <div className="grid grid-cols-2 gap-2">
        {actions.map(({ label, description, icon: Icon, iconClass }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(label)}
            className="group min-w-0 rounded-xl border border-slate-100 p-2.5 text-left transition hover:border-violet-200 hover:bg-violet-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <span className="flex items-start justify-between gap-2">
              <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconClass}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-slate-400 transition group-hover:text-violet-600"
                aria-hidden="true"
              />
            </span>
            <span className="mt-2 block text-[11px] font-semibold text-slate-800">
              {label}
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-slate-500">
              {description}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[10px] text-slate-400">
        Preview mode · Responses use mock data
      </p>
    </div>
  );
}
