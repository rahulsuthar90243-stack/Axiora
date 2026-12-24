export const MODULE_SCOPES = [
  {
    id: "projects",
    label: "Projects",
    pillClass: "bg-violet-50 text-violet-700 border-violet-200",
    inactiveClass: "bg-white text-slate-500 border-slate-200",
  },
  {
    id: "tickets",
    label: "Tickets",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200",
    inactiveClass: "bg-white text-slate-500 border-slate-200",
  },
  {
    id: "employees",
    label: "Employees",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200",
    inactiveClass: "bg-white text-slate-500 border-slate-200",
  },
  {
    id: "finance",
    label: "Finance",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    inactiveClass: "bg-white text-slate-500 border-slate-200",
  },
];

export const QUICK_PROMPTS = [
  {
    id: "prompt-blockers",
    label: "Show my active projects and their current status.",
    scope: "projects",
  },
  {
    id: "prompt-overdue",
    label: "Show all pending and overdue tickets.",
    scope: "tickets",
  },
  {
    id: "prompt-capacity",
    label: "Show employee details and assigned tasks.",
    scope: "employees",
  },
  {
    id: "prompt-expenses",
    label: "Give me a summary of business expenses and revenue.",
    scope: "finance",
  },
];
