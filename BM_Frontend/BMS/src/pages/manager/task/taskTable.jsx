import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  ChevronDown,
  MoreHorizontal,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

const PAGE_SIZE = 8;

const statusTabs = [
  { id: "all", label: "All tasks" },
  { id: "in_progress", label: "In progress" },
  { id: "in_review", label: "In review" },
  { id: "completed", label: "Completed" },
];

const getTaskId = (task) => String(task?._id ?? task?.id ?? "");

const getPersonName = (person) =>
  typeof person === "string"
    ? person
    : person?.username || person?.name || person?.email || "Unassigned";

const getProjectName = (project) =>
  typeof project === "string"
    ? project
    : project?.name || project?.title || "Project";

const getTaskStatus = (task) =>
  String(task?.status || "todo").toLowerCase().replaceAll("-", "_");

const getStatusLabel = (status) => {
  const labels = {
    todo: "To do",
    in_progress: "In progress",
    in_review: "In review",
    done: "Done",
    completed: "Completed",
  };
  return labels[status] || status.replaceAll("_", " ");
};

const getStatusClassName = (status) => {
  const classes = {
    todo: "bg-slate-100 text-slate-600",
    in_progress: "bg-amber-50 text-amber-700",
    in_review: "bg-violet-50 text-violet-700",
    done: "bg-emerald-50 text-emerald-700",
    completed: "bg-emerald-50 text-emerald-700",
  };
  return classes[status] || "bg-slate-100 text-slate-600";
};

const getDueDateDetails = (value) => {
  if (!value) return { label: "No due date", overdue: false, secondary: "" };

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return { label: "No due date", overdue: false, secondary: "" };
  }

  const dueDate = new Date(
    parsedDate.getFullYear(),
    parsedDate.getMonth(),
    parsedDate.getDate(),
  );
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const difference = Math.round((dueDate - today) / 86400000);
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(dueDate);

  if (difference < 0) {
    const daysOverdue = Math.abs(difference);
    return {
      label: formattedDate,
      overdue: true,
      secondary: `${daysOverdue} day${daysOverdue === 1 ? "" : "s"} overdue`,
    };
  }
  if (difference === 0) {
    return { label: "Today", overdue: false, secondary: "" };
  }
  if (difference === 1) {
    return { label: "Tomorrow", overdue: false, secondary: "" };
  }

  return { label: formattedDate, overdue: false, secondary: "" };
};

export default function TaskTable({
  tasks = [],
  loading = false,
  error = "",
  onDeleteTask,
  onUpdateTaskStatus,
  updatingTaskIds = new Set(),
  employeeView = false,
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [sortBy, setSortBy] = useState("due-date");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [openActionId, setOpenActionId] = useState("");
  const [actionTask, setActionTask] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const actionButtonRef = useRef(null);
  const actionMenuRef = useRef(null);

  const projects = useMemo(
    () => [...new Set(tasks.map((task) => getProjectName(task.project)))].sort(),
    [tasks],
  );
  const assignees = useMemo(
    () =>
      [...new Set(tasks.map((task) => getPersonName(task.assignee)))].sort(),
    [tasks],
  );

  const tabCounts = useMemo(() => {
    const counts = { all: tasks.length, in_progress: 0, in_review: 0, completed: 0 };
    tasks.forEach((task) => {
      const status = getTaskStatus(task);
      if (status === "in_progress") counts.in_progress += 1;
      if (status === "in_review") counts.in_review += 1;
      if (status === "done" || status === "completed") counts.completed += 1;
    });
    return counts;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      const status = getTaskStatus(task);
      const projectName = getProjectName(task.project);
      const assigneeName = getPersonName(task.assignee);
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "completed"
          ? status === "done" || status === "completed"
          : status === activeTab);
      const matchesSearch =
        !query ||
        `${task.title || ""} ${projectName} ${assigneeName}`
          .toLowerCase()
          .includes(query);
      const dueDate = getDueDateDetails(task.dueDate);

      return (
        matchesTab &&
        matchesSearch &&
        (projectFilter === "all" || projectName === projectFilter) &&
        (assigneeFilter === "all" || assigneeName === assigneeFilter) &&
        (priorityFilter === "all" ||
          String(task.priority || "medium").toLowerCase() === priorityFilter) &&
        (!overdueOnly || dueDate.overdue)
      );
    });

    return filtered.sort((first, second) => {
      if (sortBy === "name") {
        return String(first.title || "").localeCompare(String(second.title || ""));
      }
      if (sortBy === "priority") {
        const priorityOrder = { urgent: 0, critical: 0, high: 1, medium: 2, low: 3 };
        return (
          (priorityOrder[String(first.priority || "medium").toLowerCase()] ?? 4) -
          (priorityOrder[String(second.priority || "medium").toLowerCase()] ?? 4)
        );
      }

      const firstDate = first.dueDate ? new Date(first.dueDate).getTime() : Infinity;
      const secondDate = second.dueDate ? new Date(second.dueDate).getTime() : Infinity;
      return firstDate - secondDate;
    });
  }, [
    activeTab,
    assigneeFilter,
    overdueOnly,
    priorityFilter,
    projectFilter,
    search,
    sortBy,
    tasks,
  ]);

  useEffect(() => {
    setPage(1);
  }, [
    activeTab,
    assigneeFilter,
    overdueOnly,
    priorityFilter,
    projectFilter,
    search,
    sortBy,
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageTasks = filteredTasks.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const pageTaskIds = pageTasks.map(getTaskId);
  const allPageSelected =
    pageTaskIds.length > 0 && pageTaskIds.every((id) => selectedIds.has(id));
  const firstResult = filteredTasks.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const lastResult = Math.min(currentPage * PAGE_SIZE, filteredTasks.length);
  const columnCount = employeeView ? 5 : 7;

  useEffect(() => {
    if (!openActionId) return undefined;

    function dismissMenu(event) {
      if (
        actionMenuRef.current?.contains(event.target) ||
        actionButtonRef.current?.contains(event.target)
      ) {
        return;
      }
      setOpenActionId("");
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpenActionId("");
    }

    document.addEventListener("mousedown", dismissMenu);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", dismissMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openActionId]);

  function toggleTaskActions(event, task, id) {
    if (openActionId === id) {
      setOpenActionId("");
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const menuWidth = 176;
    const menuHeight = 52;
    const left = Math.max(
      8,
      Math.min(bounds.right - menuWidth, window.innerWidth - menuWidth - 8),
    );
    const top =
      window.innerHeight - bounds.bottom < menuHeight + 12 &&
      bounds.top > menuHeight + 12
        ? bounds.top - menuHeight - 4
        : bounds.bottom + 4;

    actionButtonRef.current = event.currentTarget;
    setActionTask(task);
    setMenuPosition({ left, top });
    setOpenActionId(id);
  }

  async function confirmDeleteTask() {
    if (!deleteCandidate || !onDeleteTask) return;
    setIsDeleting(true);
    setDeleteError("");
    try {
      await onDeleteTask(deleteCandidate);
      setDeleteCandidate(null);
    } catch (deleteFailure) {
      setDeleteError(deleteFailure.message || "Unable to delete this task.");
    } finally {
      setIsDeleting(false);
    }
  }

  function togglePageSelection(checked) {
    setSelectedIds((current) => {
      const next = new Set(current);
      pageTaskIds.forEach((id) => {
        if (checked) next.add(id);
        else next.delete(id);
      });
      return next;
    });
  }

  function toggleTaskSelection(taskId, checked) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(taskId);
      else next.delete(taskId);
      return next;
    });
  }

  return (
    <section
      className={`min-w-0 overflow-hidden border border-slate-200 bg-white shadow-sm ${
        employeeView ? "rounded-2xl" : "rounded-xl"
      }`}
    >
      <div className="flex min-w-0 flex-col border-b border-slate-100">
        <div
          className={`flex min-w-0 overflow-x-auto ${
            employeeView ? "gap-7 px-6 pt-5" : "gap-6 px-5 pt-4"
          }`}
          role="tablist"
          aria-label="Filter tasks by status"
        >
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`cursor-pointer inline-flex shrink-0 items-center gap-2 border-b-2 font-medium transition-colors ${
                employeeView ? "pb-4 text-sm" : "pb-3 text-xs"
              } ${
                activeTab === tab.id
                  ? "border-violet-600 text-violet-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
              <span
                className={`rounded ${
                  employeeView ? "px-2 py-1 text-xs" : "px-1.5 py-0.5 text-[11px]"
                } ${
                  activeTab === tab.id
                    ? "bg-violet-50 text-violet-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {tabCounts[tab.id]}
              </span>
            </button>
          ))}
        </div>

        <div
          className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(240px,1fr)_repeat(3,minmax(120px,auto))_auto] ${
            employeeView ? "px-6 py-5" : "px-5 py-4"
          }`}
        >
          <label className="relative block min-w-0">
            <Search
              aria-hidden="true"
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                employeeView ? "left-3 size-4" : "left-2.5 size-3.5"
              }`}
            />
            <span className="sr-only">Search tasks</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              className={`w-full rounded-md border border-slate-200 bg-white pr-3 text-slate-700 outline-none placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 ${
                employeeView ? "h-11 pl-10 text-sm" : "h-10 pl-9 text-xs"
              }`}
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter by project</span>
            <select
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
              className={`w-full appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-8 text-slate-700 outline-none focus:border-violet-400 ${
                employeeView ? "h-11 text-sm" : "h-10 text-xs"
              }`}
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project} value={project}>
                  {project}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 ${
                employeeView ? "size-4" : "size-3"
              }`}
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter by assignee</span>
            <select
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
              className={`w-full appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-8 text-slate-700 outline-none focus:border-violet-400 ${
                employeeView ? "h-11 text-sm" : "h-10 text-xs"
              }`}
            >
              <option value="all">Assignee</option>
              {assignees.map((assignee) => (
                <option key={assignee} value={assignee}>
                  {assignee}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 ${
                employeeView ? "size-4" : "size-3"
              }`}
            />
          </label>

          <label className="relative">
            <span className="sr-only">Filter by priority</span>
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className={`w-full appearance-none rounded-md border border-slate-200 bg-white pl-3 pr-8 text-slate-700 outline-none focus:border-violet-400 ${
                employeeView ? "h-11 text-sm" : "h-10 text-xs"
              }`}
            >
              <option value="all">Priority</option>
              <option value="urgent">Urgent</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 ${
                employeeView ? "size-4" : "size-3"
              }`}
            />
          </label>

          <button
            type="button"
            aria-pressed={overdueOnly}
            onClick={() => setOverdueOnly((current) => !current)}
            className={`inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 ${
              employeeView ? "h-11 px-4 text-sm" : "h-10 px-3 text-xs"
            } ${
              overdueOnly
                ? "border-violet-300 bg-violet-50 text-violet-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal
              aria-hidden="true"
              className={employeeView ? "size-4" : "size-3"}
            />
            Filters
          </button>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-2 text-slate-500 ${
            employeeView ? "px-6 pb-5 text-sm" : "px-5 pb-4 text-xs"
          }`}
        >
          <span>
            {filteredTasks.length} {filteredTasks.length === 1 ? "task" : "tasks"}
            {selectedIds.size > 0 && ` · ${selectedIds.size} selected`}
          </span>
          <label className="flex items-center gap-2">
            Sort by:
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className={`cursor-pointer bg-transparent font-medium text-slate-600 outline-none ${
                employeeView ? "text-sm" : "text-xs"
              }`}
            >
              <option value="due-date">Due date</option>
              <option value="priority">Priority</option>
              <option value="name">Task name</option>
            </select>
          </label>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className={`border-b border-red-100 bg-red-50 text-sm text-red-700 ${
            employeeView ? "px-6 py-4" : "px-5 py-3"
          }`}
        >
          {error}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-left">
          <colgroup>
            {!employeeView && <col className="w-10" />}
            <col />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
            <col className="w-[9%]" />
            <col className="w-[12%]" />
            {!employeeView && <col className="w-12" />}
          </colgroup>
          <thead className="bg-slate-50">
            <tr
              className={`font-medium text-slate-500 ${
                employeeView ? "text-sm" : "text-xs"
              }`}
            >
              {!employeeView && (
                <th className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select tasks on this page"
                    checked={allPageSelected}
                    onChange={(event) =>
                      togglePageSelection(event.target.checked)
                    }
                    className="size-4 accent-violet-600"
                  />
                </th>
              )}
              <th className={`px-3 ${employeeView ? "py-4" : "py-3"}`}>Task name</th>
              <th className={`px-3 ${employeeView ? "py-4" : "py-3"}`}>Assignee</th>
              <th className={`px-3 ${employeeView ? "py-4" : "py-3"}`}>Status</th>
              <th className={`px-3 ${employeeView ? "py-4" : "py-3"}`}>Priority</th>
              <th className={`px-3 ${employeeView ? "py-4" : "py-3"}`}>Due date</th>
              {!employeeView && (
                <th className="px-3 py-3 text-center" aria-label="Actions">
                  <MoreHorizontal
                    aria-hidden="true"
                    className="mx-auto size-4"
                  />
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className={`px-4 text-center text-slate-500 ${
                    employeeView ? "py-16 text-base" : "py-12 text-sm"
                  }`}
                >
                  Loading tasks...
                </td>
              </tr>
            ) : pageTasks.length ? (
              pageTasks.map((task, index) => {
                const id = getTaskId(task) || `task-${index}`;
                const status = getTaskStatus(task);
                const dueDate = getDueDateDetails(task.dueDate);
                const priority = String(task.priority || "medium").toLowerCase();
                const priorityClassName =
                  priority === "urgent" || priority === "critical"
                    ? "text-rose-600"
                    : priority === "high"
                      ? "text-amber-700"
                      : priority === "low"
                        ? "text-slate-500"
                        : "text-slate-600";

                return (
                  <tr key={id} className="hover:bg-slate-50/70">
                    {!employeeView && (
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          aria-label={`Select ${task.title || "task"}`}
                          checked={selectedIds.has(id)}
                          onChange={(event) =>
                            toggleTaskSelection(id, event.target.checked)
                          }
                          className="size-4 accent-violet-600"
                        />
                      </td>
                    )}
                    <td className={`min-w-0 px-3 ${employeeView ? "py-5" : "py-4"}`}>
                      <p
                        className={`truncate font-medium text-slate-900 ${
                          employeeView ? "text-base" : "text-sm"
                        }`}
                      >
                        {task.title || "Untitled task"}
                      </p>
                      <p
                        className={`truncate text-slate-500 ${
                          employeeView ? "mt-1.5 text-sm" : "mt-1 text-xs"
                        }`}
                      >
                        {getProjectName(task.project)}
                        {task.taskCode || task.code
                          ? ` · ${task.taskCode || task.code}`
                          : ""}
                      </p>
                    </td>
                    <td className={`truncate px-3 ${employeeView ? "py-5 text-sm" : "py-4 text-xs"} text-slate-700`}>
                      {getPersonName(task.assignee)}
                    </td>
                    <td className={`px-3 ${employeeView ? "py-5" : "py-4"}`}>
                      <div className="relative inline-flex max-w-full items-center">
                        <select
                          aria-label={`Update status for ${task.title || "task"}`}
                          value={
                            status === "completed" ? "done" : status
                          }
                          disabled={
                            !onUpdateTaskStatus || updatingTaskIds.has(id)
                          }
                          onChange={(event) =>
                            onUpdateTaskStatus?.(id, event.target.value)
                          }
                          className={`max-w-full cursor-pointer appearance-none rounded py-1 pl-2 pr-6 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-wait disabled:opacity-60 ${
                            employeeView ? "text-xs" : "text-[11px]"
                          } ${getStatusClassName(status)}`}
                        >
                          {!["todo", "in_progress", "done"].includes(status) &&
                            status !== "completed" && (
                              <option value={status} disabled>
                                {getStatusLabel(status)}
                              </option>
                            )}
                          <option value="todo">To do</option>
                          <option value="in_progress">In progress</option>
                          <option value="done">Done</option>
                        </select>
                        <ChevronDown
                          aria-hidden="true"
                          className="pointer-events-none absolute right-1 size-3 text-current"
                        />
                      </div>
                    </td>
                    <td className={`px-3 capitalize ${employeeView ? "py-5 text-sm" : "py-4 text-xs"} ${priorityClassName}`}>
                      {priority}
                    </td>
                    <td className={`px-3 ${employeeView ? "py-5" : "py-4"}`}>
                      <p
                        className={`${employeeView ? "text-sm" : "text-xs"} ${
                          dueDate.overdue ? "text-rose-600" : "text-slate-700"
                        }`}
                      >
                        {dueDate.label}
                      </p>
                      {dueDate.secondary && (
                        <p className={`mt-1 text-rose-500 ${employeeView ? "text-xs" : "text-[10px]"}`}>
                          {dueDate.secondary}
                        </p>
                      )}
                    </td>
                    {!employeeView && (
                      <td className="px-3 py-4 text-center">
                        <button
                          type="button"
                          aria-label={`Actions for ${task.title || "task"}`}
                          aria-expanded={openActionId === id}
                          onClick={(event) =>
                            toggleTaskActions(event, task, id)
                          }
                          className="rounded p-1 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-violet-600"
                        >
                          <MoreHorizontal
                            aria-hidden="true"
                            className="size-4"
                          />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={columnCount}
                  className={`px-4 text-center text-slate-500 ${
                    employeeView ? "py-16 text-base" : "py-12 text-sm"
                  }`}
                >
                  {tasks.length
                    ? "No tasks match these filters."
                    : "No tasks yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 ${
          employeeView ? "px-6 py-5" : "px-5 py-4"
        }`}
      >
        <p className={employeeView ? "text-sm text-slate-500" : "text-xs text-slate-500"}>
          Showing {firstResult}–{lastResult} of {filteredTasks.length} tasks
        </p>
        <nav className="flex items-center gap-1" aria-label="Task table pagination">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className={`rounded-md border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 ${
              employeeView ? "text-sm" : "text-xs"
            }`}
          >
            Previous
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1)
            .slice(Math.max(0, currentPage - 3), currentPage + 2)
            .map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-current={currentPage === pageNumber ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
                className={`rounded ${
                  employeeView ? "size-9 text-sm" : "size-8 text-xs"
                } ${
                  currentPage === pageNumber
                    ? "bg-violet-50 font-medium text-violet-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {pageNumber}
              </button>
            ))}
          <button
            type="button"
            disabled={currentPage >= pageCount}
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            className={`rounded-md border border-slate-200 px-3 py-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 ${
              employeeView ? "text-sm" : "text-xs"
            }`}
          >
            Next
          </button>
        </nav>
      </footer>

      {openActionId && actionTask && menuPosition && onDeleteTask &&
        createPortal(
          <div
            ref={actionMenuRef}
            role="menu"
            style={{
              left: `${menuPosition.left}px`,
              top: `${menuPosition.top}px`,
            }}
            className="fixed z-[70] min-w-44 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/15"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpenActionId("");
                setDeleteError("");
                setDeleteCandidate(actionTask);
              }}
              className="cursor-pointer flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Delete task
            </button>
          </div>,
          document.body,
        )}

      {deleteCandidate &&
        createPortal(
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4">
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-task-title"
              aria-describedby="delete-task-description"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                  <AlertTriangle aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="delete-task-title"
                    className="text-base font-semibold text-slate-900"
                  >
                    Delete this task?
                  </h2>
                  <p
                    id="delete-task-description"
                    className="mt-1.5 text-sm leading-5 text-slate-600"
                  >
                    <span className="font-medium text-slate-800">
                      {deleteCandidate.title || "This task"}
                    </span>{" "}
                    will be permanently deleted. This action cannot be undone.
                  </p>
                </div>
              </div>

              {deleteError && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
                >
                  {deleteError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteCandidate(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={confirmDeleteTask}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting && (
                    <span
                      aria-hidden="true"
                      className=" size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    />
                  )}
                  {isDeleting ? "Deleting..." : "Delete task"}
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </section>
  );
}