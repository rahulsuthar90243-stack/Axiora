import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  getProjects,
  getTasks,
  getTickets,
} from "../../../services/adminService.js";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "on-track", label: "On track" },
  { key: "delayed", label: "Delayed" },
  { key: "completed", label: "Completed" },
];

const STATUS_STYLES = {
  completed: {
    label: "Completed",
    className: "border border-slate-200 bg-slate-100 text-slate-700",
  },
  "on-track": {
    label: "On Track",
    className: "border border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  delayed: {
    label: "Delayed",
    className: "border border-red-200 bg-red-50 text-red-600",
  },
  cancelled: {
    label: "Cancelled",
    className: "border border-slate-200 bg-slate-100 text-slate-700",
  },
};

const GRID =
  "grid grid-cols-[2.4fr_1.6fr_1fr_1fr_1.4fr_1.2fr_0.8fr] items-center gap-4 px-7";

const HEADERS = [
  { label: "Project" },
  { label: "Lead" },
  { label: "Tasks" },
  { label: "Tickets" },
  { label: "Logged hours" },
  { label: "Status" },
  { label: "Progress", align: "text-right" },
];

const getId = (value) =>
  typeof value === "string" ? value : value?._id ?? value?.id ?? null;

const getPersonName = (person) =>
  typeof person === "string"
    ? "Manager"
    : person?.username || person?.name || person?.email || "Unassigned";

const isCompletedTask = (task) =>
  ["done", "completed"].includes(String(task.status).toLowerCase());

const isOverdue = (item) => {
  if (!item.dueDate) return false;

  const dueDate = new Date(item.dueDate);
  if (Number.isNaN(dueDate.getTime())) return false;
  dueDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
};

function createProjectRows(projects, tasks, tickets) {
  return projects.map((project) => {
    const projectId = String(getId(project) || project.name);
    const projectTasks = tasks.filter(
      (task) => String(getId(task.project)) === projectId,
    );
    const projectTickets = tickets.filter(
      (ticket) => String(getId(ticket.project)) === projectId,
    );
    const tasksDone = projectTasks.filter(isCompletedTask).length;
    const overdueOpenTask = projectTasks.some(
      (task) => !isCompletedTask(task) && isOverdue(task),
    );
    const projectStatus = String(project.status).toLowerCase();
    const atRisk =
      projectStatus === "on-hold" ||
      isOverdue(project) ||
      overdueOpenTask;
    const status =
      projectStatus === "completed"
        ? "completed"
        : projectStatus === "cancelled"
          ? "cancelled"
          : atRisk
            ? "delayed"
            : "on-track";

    return {
      id: projectId,
      name: project.name || "Untitled project",
      lead: getPersonName(project.manager),
      tasksDone,
      tasksTotal: projectTasks.length,
      openTickets: projectTickets.filter(
        (ticket) =>
          !["resolved", "closed"].includes(
            String(ticket.status).toLowerCase(),
          ),
      ).length,
      hours: null,
      status,
      progress: projectTasks.length
        ? Math.round((tasksDone / projectTasks.length) * 100)
        : null,
    };
  });
}

export default function DeliveryBreakdown() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let isMounted = true;

    const fetchDeliveryData = async () => {
      try {
        const [projectList, tasks, tickets] = await Promise.all([
          getProjects(),
          getTasks(),
          getTickets(),
        ]);
        if (
          !Array.isArray(projectList) ||
          !Array.isArray(tasks) ||
          !Array.isArray(tickets)
        ) {
          throw new Error("The server returned invalid delivery data.");
        }

        if (isMounted) {
          setProjects(createProjectRows(projectList, tasks, tickets));
          setError("");
        }
      } catch (fetchError) {
        console.error("Error fetching manager delivery breakdown:", fetchError);
        if (isMounted) {
          setError(fetchError.message || "Unable to load delivery data.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDeliveryData();
    const refreshInterval = window.setInterval(fetchDeliveryData, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter = filter === "all" || project.status === filter;
      const matchesQuery =
        !normalizedQuery ||
        project.name.toLowerCase().includes(normalizedQuery) ||
        project.lead.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [projects, query, filter]);

  return (
    <section className="w-full overflow-hidden rounded-2xl border border-slate-300/70 bg-white font-sans text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6">
        <div>
          <h2 className="text-xl font-semibold leading-tight tracking-tight">
            Detailed delivery breakdown
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tasks, tickets, and delivery health per initiative. Logged hours are
            not tracked by the server.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block">
            <span className="sr-only">Filter project or lead</span>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter project or lead..."
              className="w-60 rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </label>

          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Filter by delivery status"
          >
            {FILTERS.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilter(item.key)}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? "bg-indigo-100 text-blue-700"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="border-y border-red-100 bg-red-50 px-5 py-3 text-sm text-red-700 sm:px-7"
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div
            className={`${GRID} border-y border-slate-200 bg-indigo-50/40 py-3.5 text-xs font-semibold uppercase tracking-wide text-slate-600`}
          >
            {HEADERS.map((header) => (
              <div key={header.label} className={header.align}>
                {header.label}
              </div>
            ))}
          </div>

          {loading && projects.length === 0 ? (
            <p role="status" className="px-7 py-10 text-center text-sm text-slate-600">
              Loading delivery data...
            </p>
          ) : visible.length === 0 ? (
            <p className="px-7 py-10 text-center text-sm text-slate-600">
              {projects.length === 0
                ? "No projects returned for your manager account."
                : "No projects match your filters. Clear the search or choose All."}
            </p>
          ) : (
            visible.map((project) => {
              const status = STATUS_STYLES[project.status];
              return (
                <div
                  key={project.id}
                  className={`${GRID} border-b border-slate-200 py-5 text-sm last:border-b-0`}
                >
                  <div className="font-semibold">{project.name}</div>
                  <div className="text-slate-600">{project.lead}</div>
                  <div>
                    {project.tasksDone} / {project.tasksTotal}
                  </div>
                  <div className="text-slate-600">
                    {project.openTickets} open
                  </div>
                  <div className="text-slate-500">
                    {project.hours === null ? "Not tracked" : `${project.hours}h`}
                  </div>
                  <div>
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <div className="text-right text-sm font-bold">
                    {project.progress === null ? "—" : `${project.progress}%`}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
