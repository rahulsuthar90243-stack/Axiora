import { useEffect, useState } from "react";
import PageWrapper from "../../../components/PageWrapper.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import {
  getProjects,
  getTasks,
  updateTaskStatus,
} from "../../../services/adminService.js";
import { getTickets } from "../../../services/ticketService.js";
import { getMessageInbox } from "../../../services/message.js";
import EmployeeDashboardCards from "./card.js";
import MyTasks from "./myTask.jsx";
import MyProjects from "./myProject.jsx";
import ScheduleAndTime from "./scheduleTime.jsx";
import TicketsAndMessages from "./ticketMessage.jsx";

const isOpenTask = (task) => String(task.status).toLowerCase() !== "done";
const isOpenTicket = (ticket) =>
  !["resolved", "closed"].includes(String(ticket.status).toLowerCase());

function getWeekStart(date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function countCompletedBetween(tasks, start, end) {
  return tasks.filter((task) => {
    if (String(task.status).toLowerCase() !== "done" || !task.updatedAt) {
      return false;
    }

    const updatedAt = new Date(task.updatedAt);
    return !Number.isNaN(updatedAt.getTime()) && updatedAt >= start && updatedAt < end;
  }).length;
}

function isPastDue(dateValue) {
  if (!dateValue) return false;

  const dueDate = new Date(dateValue);
  if (Number.isNaN(dueDate.getTime())) return false;
  dueDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
}

function getEmployeeStats(tasks, tickets) {
  const now = new Date();
  const thisWeekStart = getWeekStart(now);
  const previousWeekStart = new Date(thisWeekStart);
  previousWeekStart.setDate(previousWeekStart.getDate() - 7);
  const openTasks = tasks.filter(isOpenTask);
  const openTickets = tickets.filter(isOpenTicket);
  const ticketsWithDueDates = openTickets.filter((ticket) => ticket.dueDate);
  const onTrackTickets = ticketsWithDueDates.filter(
    (ticket) => !isPastDue(ticket.dueDate),
  ).length;

  return {
    openTasks: openTasks.length,
    overdueTasks: openTasks.filter((task) => isPastDue(task.dueDate)).length,
    completedThisWeek: countCompletedBetween(tasks, thisWeekStart, now),
    completedLastWeek: countCompletedBetween(tasks, previousWeekStart, thisWeekStart),
    openTickets: openTickets.length,
    slaText: ticketsWithDueDates.length
      ? `${Math.round((onTrackTickets / ticketsWithDueDates.length) * 100)}% SLA on track`
      : openTickets.length
        ? "SLA not set"
        : "No open tickets",
    slaClassName: ticketsWithDueDates.length
      ? onTrackTickets === ticketsWithDueDates.length
        ? "text-emerald-700"
        : "text-red-600"
      : "text-slate-500",
  };
}

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageError, setMessageError] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatShortDate = (value) => {
    if (!value) return "No due date";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "No due date";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    }).format(date);
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchDashboardData() {
      try {
        const [taskData, ticketData, projectData] = await Promise.all([
          getTasks(),
          getTickets(),
          getProjects(),
        ]);
        if (
          !Array.isArray(taskData) ||
          !Array.isArray(ticketData) ||
          !Array.isArray(projectData)
        ) {
          throw new Error("The dashboard data response was invalid.");
        }

        if (isMounted) {
          setTasks(taskData);
          setTickets(ticketData);
          setProjects(projectData);
          setStats(getEmployeeStats(taskData, ticketData));
        }
      } catch (fetchError) {
        console.error("Error fetching employee dashboard data:", fetchError);
        if (isMounted) {
          setError(fetchError.message || "Unable to load employee dashboard.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }

      if (user?.role && user?.id) {
        try {
          const inbox = await getMessageInbox(user.role, String(user.id));
          if (isMounted) {
            setMessages(
              inbox
                .filter(({ latestMessage }) => latestMessage)
                  .slice(0, 3)
                .map(({ person, latestMessage }) => ({
                  id: latestMessage._id || `${person._id}-${latestMessage.createdAt}`,
                  sender: person.username || person.name || "Team member",
                  time: latestMessage.createdAt
                    ? new Intl.DateTimeFormat("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(latestMessage.createdAt))
                    : "",
                  text: latestMessage.text || "",
                })),
            );
          }
        } catch (messageFetchError) {
          console.error("Error fetching employee dashboard messages:", messageFetchError);
          if (isMounted) {
            setMessageError(
              messageFetchError.message || "Unable to load recent messages.",
            );
          }
        }
      }
    }

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.role]);

  async function completeTask(taskId) {
    try {
      await updateTaskStatus(taskId, "done");
      const updatedTasks = tasks.map((task) =>
        String(task._id || task.id) === String(taskId)
          ? { ...task, status: "done", updatedAt: new Date().toISOString() }
          : task,
      );
      setTasks(updatedTasks);
      setStats(getEmployeeStats(updatedTasks, tickets));
    } catch (taskError) {
      console.error("Error completing employee task:", taskError);
      setError(taskError.message || "Unable to complete task.");
    }
  }

  const openTasks = tasks.filter(isOpenTask);
  const taskRows = openTasks.map((task) => ({
    id: task._id || task.id,
    reference: task.taskNumber || task.key || "Task",
    title: task.title || "Untitled task",
    project:
      typeof task.project === "object"
        ? task.project?.name || "Project"
        : "Project",
    status: isPastDue(task.dueDate)
      ? "Overdue"
      : String(task.status).toLowerCase() === "in_progress"
        ? "In Progress"
        : "To Do",
    due: formatShortDate(task.dueDate),
  }));
  const projectRows = projects
    .filter(
      (project) =>
        !["completed", "cancelled"].includes(
          String(project.status).toLowerCase(),
        ),
    )
    .map((project) => {
      const projectId = String(project._id || project.id || "");
      const projectTasks = tasks.filter((task) => {
        const taskProjectId =
          typeof task.project === "object"
            ? task.project?._id || task.project?.id
            : task.project;
        return String(taskProjectId || "") === projectId;
      });
      const completedTasks = projectTasks.filter(
        (task) => String(task.status).toLowerCase() === "done",
      ).length;
      const status = String(project.status).toLowerCase();

      return {
        id: projectId,
        name: project.name || "Untitled project",
        tasks: projectTasks.length,
        due: formatShortDate(project.dueDate),
        status:
          status === "on-hold" || isPastDue(project.dueDate)
            ? "At Risk"
            : "On Track",
        progress: projectTasks.length
          ? Math.round((completedTasks / projectTasks.length) * 100)
          : 0,
      };
    });
  const ticketRows = tickets
    .filter(isOpenTicket)
    .map((ticket) => ({
      id: ticket._id || ticket.id,
      reference: ticket.ticketNumber || ticket.key || "Ticket",
      title: ticket.title || "Untitled ticket",
      priority: `${String(ticket.priority || "medium")
        .charAt(0)
        .toUpperCase()}${String(ticket.priority || "medium").slice(1)} priority`,
      sla: ticket.dueDate
        ? isPastDue(ticket.dueDate)
          ? "Past due"
          : `Due ${formatShortDate(ticket.dueDate)}`
        : "No SLA deadline",
    }));
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <PageWrapper className="pt-0! bg-[#f8f7ff]! p-3! sm:p-4! lg:p-6!">
      <div className="flex w-full min-w-0 flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <header className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {greeting}, {user?.username || "there"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Your tasks, project updates, and assigned tickets for today.
          </p>
        </header>

        <EmployeeDashboardCards
          stats={stats}
          loading={loading}
          error={Boolean(error)}
        />

        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="min-w-0">
            <MyTasks
              tasks={taskRows}
              totalOpen={stats?.openTasks ?? 0}
              onComplete={completeTask}
              loading={loading}
            />
          </div>
          <div className="min-w-0">
            <ScheduleAndTime
              events={[]}
              hours={[]}
              compactEmpty={taskRows.length === 0}
            />
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <MyProjects projects={projectRows} loading={loading} />
          <TicketsAndMessages
            tickets={ticketRows}
            messages={messages}
            messageError={messageError}
          />
        </div>
      </div>
    </PageWrapper>
  );
}