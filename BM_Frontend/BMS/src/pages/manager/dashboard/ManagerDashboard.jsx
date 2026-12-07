import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  FolderKanban,
  Plus,
  Ticket,
  TriangleAlert,
  UsersRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "../../../components/PageWrapper.jsx";
import StatCard from "../../../components/StatCard.jsx";
import { getProjects, getTickets } from "../../../services/adminService.js";
import TeamVelocity from "./teamVolocity.jsx";
import TeamWorkload from "./teamWorkload.jsx";
import MyProjects from "./myProject.jsx";
import DueSoon from "./dueSoon.jsx";

const isOpenTicket = (ticket) =>
  !["resolved", "closed"].includes(ticket.status);

const isOverdue = (item) => {
  if (!item.dueDate) return false;

  const dueDate = new Date(item.dueDate);
  if (Number.isNaN(dueDate.getTime())) return false;
  dueDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
};

const getMemberId = (member) => {
  if (typeof member === "string") return member;
  return member?._id ?? member?.id ?? null;
};

const getPersonName = (person) =>
  typeof person === "string"
    ? person
    : person?.username || person?.name || person?.email || "Unassigned";

const getPersonId = (person) =>
  typeof person === "string" ? person : person?._id || person?.id || null;

const initials = (name) =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

const formatShortDate = (value) => {
  if (!value) return "No due date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No due date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  }).format(date);
};

const projectStatusLabel = (status) => {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "delayed" || normalized === "cancelled") return "Delayed";
  if (normalized === "at_risk" || normalized === "planned" || normalized === "pending")
    return "At risk";
  return "On track";
};

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        const [projects, tickets] = await Promise.all([
          getProjects(),
          getTickets(),
        ]);
        const managerProjects = Array.isArray(projects) ? projects : [];
        const managerTickets = Array.isArray(tickets) ? tickets : [];
        const teamMemberIds = new Set(
          managerProjects
            .flatMap((project) => project.members ?? [])
            .map(getMemberId)
            .filter(Boolean)
            .map(String),
        );
        const overdueProjects = managerProjects.filter(
          (project) =>
            !["completed", "cancelled"].includes(project.status) &&
            isOverdue(project),
        ).length;
        const overdueTickets = managerTickets.filter(
          (ticket) => isOpenTicket(ticket) && isOverdue(ticket),
        ).length;

        if (isMounted) {
          setProjects(managerProjects);
          setTickets(managerTickets);
          setStats({
            activeProjects: managerProjects.filter(
              (project) => project.status === "active",
            ).length,
            teamMembers: teamMemberIds.size,
            activeTickets: managerTickets.filter(isOpenTicket).length,
            overdueItems: overdueProjects + overdueTickets,
          });
        }
      } catch (fetchError) {
        console.error("Error fetching manager dashboard data:", fetchError);
        if (isMounted) {
          setError(fetchError.message || "Unable to load manager dashboard.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const workloadMembers = useMemo(() => {
    const people = new Map();
    const addPerson = (person) => {
      if (!person) return;
      const id = getPersonId(person);
      if (id && !people.has(String(id))) {
        people.set(String(id), person);
      }
    };

    projects.forEach((project) => (project.members || []).forEach(addPerson));
    tickets.forEach((ticket) => addPerson(ticket.assignedTo));

    const openTickets = tickets.filter(isOpenTicket);
    return [...people.values()]
      .map((person) => ({
        name: getPersonName(person),
        role: person.role === "employee" ? "Team Member" : person.role || "Team Member",
        tasks: openTickets.filter(
          (ticket) => String(getPersonId(ticket.assignedTo)) === String(getPersonId(person)),
        ).length,
        color: "blue",
      }))
      .filter((member) => member.tasks > 0)
      .sort((a, b) => b.tasks - a.tasks)
      .slice(0, 4);
  }, [projects, tickets]);

  const projectRows = useMemo(
    () =>
      projects
        .filter((project) => !["completed", "cancelled"].includes(String(project.status).toLowerCase()))
        .slice(0, 4)
        .map((project) => {
          const projectId = String(project._id || project.id || "");
          const projectTickets = tickets.filter(
            (ticket) =>
              String(
                typeof ticket.project === "string"
                  ? ticket.project
                  : ticket.project?._id || ticket.project?.id || "",
              ) === projectId,
          );
          const total = projectTickets.length;
          const done = projectTickets.filter(
            (ticket) => ["resolved", "closed"].includes(String(ticket.status).toLowerCase()),
          ).length;
          return {
            name: project.name || "Untitled project",
            done,
            total: total || 1,
            status: projectStatusLabel(project.status),
            due: formatShortDate(project.dueDate),
            team: (project.members || []).length,
          };
        }),
    [projects, tickets],
  );

  const dueSoonTasks = useMemo(
    () =>
      tickets
        .filter((ticket) => isOpenTicket(ticket) && ticket.dueDate)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4)
        .map((ticket) => {
          const assignee = getPersonName(ticket.assignedTo);
          const priority = String(ticket.priority || "medium");
          return {
            title: ticket.title || "Untitled task",
            assignee,
            initials: initials(assignee),
            color: "blue",
            priority: priority.charAt(0).toUpperCase() + priority.slice(1),
            due: formatShortDate(ticket.dueDate),
          };
        }),
    [tickets],
  );

  const statCards = [
    {
      id: "active-projects",
      label: "Active Projects",
      value: stats?.activeProjects ?? "—",
      subtitle: "Projects you manage",
      icon: FolderKanban,
      color: "text-violet-600",
    },
    {
      id: "team-members",
      label: "Team Members",
      value: stats?.teamMembers ?? "—",
      subtitle: "Across your projects",
      icon: UsersRound,
      color: "text-blue-600",
    },
    {
      id: "active-tickets",
      label: "Active Tickets",
      value: stats?.activeTickets ?? "—",
      subtitle: "Awaiting resolution",
      icon: Ticket,
      color: "text-amber-600",
    },
    {
      id: "overdue-items",
      label: "Overdue Items",
      value: stats?.overdueItems ?? "—",
      subtitle: "Past their due date",
      icon: TriangleAlert,
      color: "text-rose-600",
      valueColor: "text-rose-600",
    },
  ];

  return (
    <PageWrapper className="pt-0!">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Team overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Good morning&apos;s where your team stands.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 shadow-sm hover:bg-slate-50"
          >
            <CalendarDays className="size-4 text-slate-400" aria-hidden="true" />
            {new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            }).format(new Date())}
          </button>
          {/* <button
            type="button"
            onClick={() => navigate("/manager/tasks")}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-blue-600 px-3.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 cursor-pointer"
          >
            <Plus className="size-4" aria-hidden="true"/>
            Create task
          </button> */}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        {statCards.map(({ id, ...stat }) => (
          <StatCard
            key={id}
            {...stat}
            value={loading ? "—" : stat.value}
          />
        ))}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-6">
        <div className="min-w-0 lg:col-span-3">
          <TeamVelocity data={[]} activeLabel="No sprint history" />
        </div>
        <div className="lg:col-span-2">
          <TeamWorkload
            members={workloadMembers}
            totalMembers={stats?.teamMembers ?? 12}
            onViewAll={() => navigate("/manager/team-members")}
          />
        </div>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-6">
        <div className="lg:col-span-3">
          <MyProjects
            projects={projectRows}
            totalActive={stats?.activeProjects ?? 8}
            onViewAll={() => navigate("/manager/projects")}
          />
        </div>
        <div className="lg:col-span-2">
          <DueSoon
            tasks={dueSoonTasks}
            onOpenBoard={() => navigate("/manager/tasks")}
          />
        </div>
      </div>
    </PageWrapper>
  );
}
