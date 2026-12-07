import { useEffect, useState } from "react";
import {
  BadgeCheck,
  ClipboardCheck,
  Timer,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Card from "../../../components/Card.jsx";
import PageWrapper from "../../../components/PageWrapper.jsx";
import { getProjects, getTasks, getTickets } from "../../../services/adminService.js";
import AttentionPanel from "./attentionPanel.jsx";
import WeeklyProgressTrend from "./progressTrend.jsx";
import DeliveryBreakdown from "./deliveryBreakdown.jsx";

const isOverdue = (item) => {
  if (!item.dueDate) return false;

  const dueDate = new Date(item.dueDate);
  if (Number.isNaN(dueDate.getTime())) return false;
  dueDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
};

const formatDate = (dateValue) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(dateValue));            

const getPersonId = (person) =>
  typeof person === "string" ? person : person?._id ?? person?.id ?? null;

const getPersonName = (person) =>
  typeof person === "string"
    ? "Team member"
    : person?.username || person?.name || person?.email || "Team member";

const isCompletedTask = (task) =>
  String(task.status).toLowerCase() === "done";

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

function createProgressTrend(tasks, projects) {
  const now = new Date();
  const currentWeekStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const daysSinceMonday = (currentWeekStart.getDay() + 6) % 7;
  currentWeekStart.setDate(currentWeekStart.getDate() - daysSinceMonday);

  const datedTasks = tasks.map((task) => ({
    task,
    createdAt: parseDate(task.createdAt),
    lastUpdatedAt: parseDate(task.updatedAt) || parseDate(task.createdAt),
    dueDate: parseDate(task.dueDate),
  }));
  const points = Array.from({ length: 6 }, (_, index) => {
    const pointDate = new Date(currentWeekStart);
    pointDate.setDate(pointDate.getDate() - (5 - index) * 7 + 6);
    if (index === 5) pointDate.setTime(now.getTime());

    const createdByPoint = (entry) =>
      entry.createdAt && entry.createdAt <= pointDate;
    const completedByPoint = datedTasks.filter(
      (entry) =>
        isCompletedTask(entry.task) &&
        createdByPoint(entry) &&
        entry.lastUpdatedAt &&
        entry.lastUpdatedAt <= pointDate,
    ).length;
    const plannedByPoint = datedTasks.filter(
      (entry) =>
        createdByPoint(entry) && entry.dueDate && entry.dueDate <= pointDate,
    ).length;

    return {
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
      }).format(pointDate),
      actual: tasks.length
        ? Math.round((completedByPoint / tasks.length) * 100)
        : 0,
      planned: tasks.length
        ? Math.round((plannedByPoint / tasks.length) * 100)
        : 0,
    };
  });
  const hasData =
    tasks.length > 0 &&
    datedTasks.some(
      (entry) => entry.createdAt || entry.lastUpdatedAt || entry.dueDate,
    );
  const progressChange =
    points.length > 1 ? points[points.length - 1].actual - points[points.length - 2].actual : 0;
  const activeProjects = projects.filter(
    (project) => String(project.status).toLowerCase() === "active",
  ).length;

  return {
    title: "Weekly progress trend & project delivery",
    subtitle:
      "Actual completion uses task update dates; planned progress uses task due dates",
    badge: hasData
      ? `${progressChange >= 0 ? "+" : ""}${progressChange} pts actual progress this week`
      : "No task history",
    badgeClassName: hasData
      ? progressChange >= 0
        ? "bg-emerald-100 text-emerald-900"
        : "bg-red-100 text-red-900"
      : "bg-slate-100 text-slate-700",
    badgeDotClassName: hasData
      ? progressChange >= 0
        ? "bg-emerald-600"
        : "bg-red-600"
      : "bg-slate-500",
    activeProjects,
    points,
    hasData,
  };
}

const metrics = [
  {
    id: "delivery-velocity",
    dataKey: "deliveryVelocity",
    label: "Delivery velocity",
    icon: TrendingUp,
    iconClassName: "bg-blue-100 text-blue-700",
  },
  {
    id: "billable-utilization",
    dataKey: "billableUtilization",
    label: "Billable utilization",
    icon: Timer,
    iconClassName: "bg-violet-100 text-violet-700",
  },
  {
    id: "ticket-sla-rate",
    dataKey: "ticketSlaRate",
    label: "Ticket SLA rate",
    icon: BadgeCheck,
    iconClassName: "bg-emerald-100 text-emerald-700",
  },
  {
    id: "task-throughput",
    dataKey: "taskThroughput",
    label: "Task throughput",
    icon: ClipboardCheck,
    iconClassName: "bg-red-100 text-red-700",
  },
];

function createReportData(tasks, tickets, projects) {
  const completedTasks = tasks.filter(isCompletedTask);
  const overdueTasks = tasks.filter(
    (task) => !isCompletedTask(task) && isOverdue(task),
  );
  const overdueTickets = tickets.filter(
    (ticket) =>
      !["resolved", "closed"].includes(String(ticket.status).toLowerCase()) &&
      isOverdue(ticket),
  );
  const atRiskProjects = projects.filter(
    (project) =>
      !["completed", "cancelled"].includes(
        String(project.status).toLowerCase(),
      ) && isOverdue(project),
  );

  const teamMembers = new Map();
  projects.forEach((project) => {
    (project.members || []).forEach((member) => {
      const memberId = getPersonId(member);
      if (memberId && !teamMembers.has(String(memberId))) {
        teamMembers.set(String(memberId), {
          name: getPersonName(member),
          openTasks: 0,
        });
      }
    });
  });

  tasks.forEach((task) => {
    if (isCompletedTask(task) || !task.assignee) return;

    const assigneeId = getPersonId(task.assignee);
    if (!assigneeId) return;

    const key = String(assigneeId);
    if (!teamMembers.has(key)) {
      teamMembers.set(key, {
        name: getPersonName(task.assignee),
        openTasks: 0,
      });
    }
    teamMembers.get(key).openTasks += 1;
  });

  const workload = [...teamMembers.values()].sort(
    (first, second) =>
      second.openTasks - first.openTasks ||
      first.name.localeCompare(second.name),
  );
  const busiestMember = workload[0];
  const leastBusyMember = workload[workload.length - 1];
  const workloadGap =
    workload.length > 1
      ? busiestMember.openTasks - leastBusyMember.openTasks
      : 0;
  const workloadImbalance = workload.length > 1 && workloadGap >= 3;

  const deadlineDescriptions = [
    ...overdueTasks.slice(0, 2).map(
      (task) => `${task.title || "Untitled task"} (due ${formatDate(task.dueDate)})`,
    ),
    ...atRiskProjects.slice(0, 2).map(
      (project) =>
        `${project.name || "Untitled project"} (due ${formatDate(project.dueDate)})`,
    ),
  ];
  const deadlineItemCount = overdueTasks.length + atRiskProjects.length;
  const deadlineBody =
    deadlineItemCount === 0
      ? "No overdue tasks or past-due projects."
      : `${deadlineDescriptions.join("; ")}${
          deadlineItemCount > deadlineDescriptions.length
            ? `; and ${deadlineItemCount - deadlineDescriptions.length} more`
            : ""
        }.`;

  const workloadHeadline =
    workload.length === 0
      ? "No team workload data"
      : workload.length === 1
        ? `${busiestMember.name} · ${busiestMember.openTasks} open tasks`
        : workloadImbalance
          ? `${busiestMember.name} has ${busiestMember.openTasks} open · ${leastBusyMember.name} has ${leastBusyMember.openTasks}`
          : `Workload is balanced across ${workload.length} members`;

  const workloadBody =
    workload.length === 0
      ? "No team members were returned for your managed projects."
      : `Open-task counts show a ${workloadGap}-task gap between the busiest and least-busy members. Capacity hours are not tracked by the server.`;

  const actions = [];
  if (overdueTasks.length > 0) {
    actions.push({
      label: `Review ${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"}`,
      icon: "arrow",
      path: "/manager/tasks",
    });
  }
  if (atRiskProjects.length > 0) {
    actions.push({
      label: `Review ${atRiskProjects.length} past-due project${atRiskProjects.length === 1 ? "" : "s"}`,
      icon: "arrow",
      path: "/manager/projects",
    });
  }
  if (workloadImbalance) {
    actions.push({
      label: "Review team workload balance",
      icon: "swap",
      path: "/manager/team-members",
    });
  }
  if (actions.length === 0) {
    actions.push({
      label: "View task board",
      icon: "arrow",
      path: "/manager/tasks",
    });
  }

  const completionRate = tasks.length
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : null;

  return {
    metrics: {
      deliveryVelocity: {
        value: completionRate === null ? "—" : `${completionRate}%`,
        detail:
          completionRate === null
            ? "No tasks returned"
            : `${completedTasks.length} of ${tasks.length} tasks complete`,
        detailClassName: "text-emerald-700",
      },
      billableUtilization: {
        value: "—",
        detail: "Billable hours are not tracked",
        detailClassName: "text-slate-500",
      },
      ticketSlaRate: {
        value: "—",
        detail: "Response-time data is not tracked",
        detailClassName: "text-slate-500",
      },
      taskThroughput: {
        value: String(completedTasks.length),
        detail: `${overdueTasks.length + overdueTickets.length} overdue items`,
        detailClassName: "text-red-700",
      },
    },
    attention: {
      alertCount:
        deadlineItemCount + (workloadImbalance ? 1 : 0),
      deadline: {
        headline: `${overdueTasks.length} overdue task${overdueTasks.length === 1 ? "" : "s"} · ${atRiskProjects.length} projects at risk`,
        body: deadlineBody,
        linkLabel:
          deadlineItemCount > 0
            ? "Inspect risky deadlines"
            : "Review deadlines",
      },
      workload: {
        headline: workloadHeadline,
        body: workloadBody,
        linkLabel: "View workload balance",
      },
      actions,
    },
    progressTrend: createProgressTrend(tasks, projects),
  };
}

export default function Report() {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchReportData = async () => {
      try {
        const [tasks, tickets, projects] = await Promise.all([
          getTasks(),
          getTickets(),
          getProjects(),
        ]);
        if (
          !Array.isArray(tasks) ||
          !Array.isArray(tickets) ||
          !Array.isArray(projects)
        ) {
          throw new Error("The server returned an invalid report response.");
        }

        if (isMounted) {
          setReportData(createReportData(tasks, tickets, projects));
          setError("");
        }
      } catch (fetchError) {
        console.error("Error fetching manager report data:", fetchError);
        if (isMounted) {
          setError(fetchError.message || "Unable to load report data.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchReportData();
    const refreshInterval = window.setInterval(fetchReportData, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  return (
    <PageWrapper>
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <section
        aria-label="Report metrics"
        className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const data = reportData?.metrics[metric.dataKey];

          return (
            <Card
              key={metric.id}
              className="rounded-xl border-slate-300 p-4 sm:p-5 lg:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="truncate text-sm font-medium text-slate-700">
                  {metric.label}
                </h2>
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${metric.iconClassName}`}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>
              <div className="mt-4 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-3xl font-semibold leading-none tracking-tight text-slate-900">
                  {loading ? "—" : data?.value ?? "—"}
                </p>
                <p className={`text-xs ${data?.detailClassName || "text-slate-500"}`}>
                  {loading ? "Loading…" : data?.detail || ""}
                </p>
              </div>
            </Card>
          );
        })}
      </section>

      {reportData ? (
        <>
          <AttentionPanel
            data={reportData.attention}
            onInspectDeadlines={() => navigate("/manager/tasks")}
            onViewWorkload={() => navigate("/manager/team-members")}
            onAction={(action) => navigate(action.path || "/manager/tasks")}
          />
          <WeeklyProgressTrend data={reportData.progressTrend} />
        </>
      ) : (
        <p role="status" className="text-sm text-slate-500">
          {loading ? "Loading attention data…" : "Attention data is unavailable."}
        </p>
      )}
      <DeliveryBreakdown />
    </PageWrapper>
  );
}