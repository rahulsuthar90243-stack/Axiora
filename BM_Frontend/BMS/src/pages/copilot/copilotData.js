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
    label: "Summarize Website Revamp blockers",
    scope: "projects",
  },
  {
    id: "prompt-overdue",
    label: "Which tickets are overdue?",
    scope: "tickets",
  },
  {
    id: "prompt-capacity",
    label: "Check employee capacity",
    scope: "employees",
  },
  {
    id: "prompt-expenses",
    label: "Summarize this month's expenses",
    scope: "finance",
  },
];

export const INITIAL_CONVERSATIONS = [
  {
    id: "conv-1",
    title: "Website Revamp · Q4 Risk",
    module: "Projects",
    time: "10:42 AM",
    queueLabel: "Tickets: Open Queue",
    messages: [
      {
        id: "msg-1",
        role: "user",
        text: "Summarize what is blocking Website Revamp, check overdue tickets, and propose task assignments.",
      },
      {
        id: "msg-2",
        role: "assistant",
        tags: [
          { label: "Projects · Website Revamp", tone: "violet" },
          { label: "Tickets · TKT-409", tone: "blue" },
          { label: "Finance · Q4 Budget", tone: "emerald" },
        ],
        summaryParts: [
          { text: "Website Revamp has ", bold: false },
          { text: "2 overdue items", bold: true },
          { text: " and ", bold: false },
          { text: "1 high-priority SLA ticket", bold: true },
          { text: ". Budget utilization is healthy at ", bold: false },
          { text: "74%", bold: true },
          { text: " ($14,280 of $19,300).", bold: false },
        ],
        rows: [
          {
            item: "TASK-151 · Header layout QA",
            module: "Projects",
            moduleTone: "text-violet-600",
            status: "Overdue",
            statusTone: "bg-rose-50 text-rose-600",
            owner: "Unassigned",
          },
          {
            item: "TKT-409 · SSO callback redirect",
            module: "Tickets",
            moduleTone: "text-blue-600",
            status: "SLA 3h",
            statusTone: "bg-rose-50 text-rose-600",
            owner: "vp",
          },
        ],
        action: {
          title: "Confirm Workspace Action",
          descriptionParts: [
            { text: "Assign ", bold: false },
            { text: "TASK-151", bold: true },
            { text: " to ", bold: false },
            { text: "Mahipal", bold: true },
            { text: " (38% capacity) and route ", bold: false },
            { text: "TKT-409", bold: true },
            { text: " to ", bold: false },
            { text: "Nilesh", bold: true },
            { text: ".", bold: false },
          ],
          confirmed: true,
        },
      },
    ],
  },
  {
    id: "conv-2",
    title: "Overdue Tickets SLA Audit",
    module: "Tickets",
    time: "Yesterday",
    queueLabel: "Tickets: SLA Watch",
    messages: [
      {
        id: "msg-201",
        role: "user",
        text: "Which tickets are overdue or approaching SLA breach today?",
      },
      {
        id: "msg-202",
        role: "assistant",
        tags: [
          { label: "Tickets · SLA Queue", tone: "blue" },
          { label: "Employees · On-call", tone: "amber" },
        ],
        summaryParts: [
          { text: "There are ", bold: false },
          { text: "2 open tickets", bold: true },
          { text: " requiring immediate attention before end of day.", bold: false },
        ],
        rows: [
          {
            item: "TKT-409 · SSO callback redirect",
            module: "Tickets",
            moduleTone: "text-blue-600",
            status: "SLA 3h",
            statusTone: "bg-rose-50 text-rose-600",
            owner: "vp",
          },
          {
            item: "TKT-412 · Invoice PDF export",
            module: "Tickets",
            moduleTone: "text-blue-600",
            status: "Due Today",
            statusTone: "bg-amber-50 text-amber-700",
            owner: "nilesh",
          },
        ],
      },
    ],
  },
  {
    id: "conv-3",
    title: "December Expense Summary",
    module: "Finance",
    time: "Dec 12",
    queueLabel: "Finance: Q4 Ledger",
    messages: [
      {
        id: "msg-301",
        role: "user",
        text: "Summarize this month's expenses and highlight any variance.",
      },
      {
        id: "msg-302",
        role: "assistant",
        tags: [{ label: "Finance · December 2026", tone: "emerald" }],
        summaryParts: [
          { text: "Total December spend stands at ", bold: false },
          { text: "$14,280", bold: true },
          { text: " against a ", bold: false },
          { text: "$19,300", bold: true },
          { text: " monthly allocation (74% utilized).", bold: false },
        ],
        rows: [
          {
            item: "Cloud Infrastructure & Hosting",
            module: "Finance",
            moduleTone: "text-emerald-600",
            status: "On Budget",
            statusTone: "bg-emerald-50 text-emerald-700",
            owner: "Admin",
          },
          {
            item: "Software Licenses & SaaS",
            module: "Finance",
            moduleTone: "text-emerald-600",
            status: "Reviewed",
            statusTone: "bg-blue-50 text-blue-700",
            owner: "Finance Team",
          },
        ],
      },
    ],
  },
  {
    id: "conv-4",
    title: "Team Capacity & Onboarding",
    module: "Employees",
    time: "Dec 10",
    queueLabel: "Employees: Workload",
    messages: [
      {
        id: "msg-401",
        role: "user",
        text: "Check current employee capacity across active projects.",
      },
      {
        id: "msg-402",
        role: "assistant",
        tags: [
          { label: "Employees · Capacity", tone: "amber" },
          { label: "Projects · Active", tone: "violet" },
        ],
        summaryParts: [
          { text: "Average team utilization is ", bold: false },
          { text: "58%", bold: true },
          { text: ". ", bold: false },
          { text: "Mahipal", bold: true },
          { text: " has the most available bandwidth (38% capacity).", bold: false },
        ],
        rows: [
          {
            item: "Mahipal · Frontend & QA",
            module: "Employees",
            moduleTone: "text-amber-600",
            status: "38% Load",
            statusTone: "bg-emerald-50 text-emerald-700",
            owner: "Available",
          },
          {
            item: "Nilesh · Backend & Auth",
            module: "Employees",
            moduleTone: "text-amber-600",
            status: "62% Load",
            statusTone: "bg-blue-50 text-blue-700",
            owner: "Balanced",
          },
        ],
      },
    ],
  },
];

export function buildReplyForPrompt(promptText) {
  return {
    id: `msg-${Date.now()}`,
    role: "assistant",
    tags: [
      { label: "Projects · Workspace", tone: "violet" },
      { label: "Tickets · Live Queue", tone: "blue" },
    ],
    summaryParts: [
      { text: "Analyzed your request: ", bold: false },
      { text: `"${promptText}"`, bold: true },
      { text: ". No critical blockers detected across active modules.", bold: false },
    ],
    rows: [
      {
        item: "Workspace Status Check",
        module: "Projects",
        moduleTone: "text-violet-600",
        status: "On Track",
        statusTone: "bg-emerald-50 text-emerald-700",
        owner: "Team",
      },
    ],
  };
}
