import { useCallback, useEffect, useMemo, useState } from "react";
import PageWrapper from "../../../components/PageWrapper.jsx";
import {
  createTask,
  deleteTask,
  getCompanyEmployees,
  getProjects,
  getTasks,
  updateTaskStatus,
} from "../../../services/adminService.js";
import TaskFormModal from "./TaskFormModal.jsx";
import TaskHeader from "./taskHeader.jsx";
import TaskTable from "./taskTable.jsx";

const normalizeStatus = (task) =>
  String(task?.status || "todo").toLowerCase().replaceAll("-", "_");

function getTaskSummaryStats(tasks) {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const activeTasks = tasks.filter(
    (task) => !["done", "completed"].includes(normalizeStatus(task)),
  );
  const projectIds = new Set(
    activeTasks
      .map((task) => {
        const project = task.project;
        return String(
          typeof project === "string" ? project : project?._id ?? project?.id ?? "",
        );
      })
      .filter(Boolean),
  );
  const formatDate = (date) =>
    new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
      date,
    );

  return {
    activeTasks: activeTasks.length,
    activeProjects: projectIds.size,
    dueThisWeek: activeTasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      return !Number.isNaN(dueDate.getTime()) &&
        dueDate >= weekStart &&
        dueDate < weekEnd;
    }).length,
    dueDateRange: `${formatDate(weekStart)}–${formatDate(new Date(weekEnd.getTime() - 1))}`,
    overdue: activeTasks.filter((task) => {
      if (!task.dueDate) return false;
      const dueDate = new Date(task.dueDate);
      return !Number.isNaN(dueDate.getTime()) && dueDate < new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
      );
    }).length,
    awaitingReview: tasks.filter(
      (task) => normalizeStatus(task) === "in_review",
    ).length,
  };
}

export default function TaskPage({ employeeView = false }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTaskIds, setUpdatingTaskIds] = useState(() => new Set());
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isFormOptionsLoading, setIsFormOptionsLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const employeeStats = useMemo(() => getTaskSummaryStats(tasks), [tasks]);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        const result = await getTasks();
        if (active) {
          setTasks(Array.isArray(result) ? result : []);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Unable to load tasks.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTasks();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isCreateOpen) return undefined;

    let active = true;
    setIsFormOptionsLoading(true);
    setFormError("");

    Promise.all([
      getProjects(),
      employeeView ? Promise.resolve([]) : getCompanyEmployees(),
    ])
      .then(([projectList, employeeList]) => {
        if (!active) return;
        setProjects(Array.isArray(projectList) ? projectList : []);
        setEmployees(Array.isArray(employeeList) ? employeeList : []);
      })
      .catch((loadError) => {
        if (active) {
          setFormError(loadError.message || "Unable to load project options.");
        }
      })
      .finally(() => {
        if (active) setIsFormOptionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [employeeView, isCreateOpen]);

  const handleCreateTask = useCallback(
    async (form) => {
      setIsSaving(true);
      setFormError("");
      try {
        const createdTask = await createTask(form.projectId, {
          title: form.title,
          description: form.description,
          ...(employeeView ? {} : { assignee: form.assignee || undefined }),
          priority: form.priority,
          status: employeeView ? "todo" : form.status,
          dueDate: form.dueDate || undefined,
        });
        const project = projects.find(
          (item) => String(item._id ?? item.id) === form.projectId,
        );
        const assignee = employees.find(
          (item) => String(item._id ?? item.id) === form.assignee,
        );
        setTasks((current) => [
          {
            ...createdTask,
            project: project || createdTask.project,
            assignee: employeeView ? createdTask.assignee : assignee || null,
          },
          ...current,
        ]);
        setIsCreateOpen(false);
      } catch (createError) {
        setFormError(createError.message || "Unable to create task.");
      } finally {
        setIsSaving(false);
      }
    },
    [employeeView, employees, projects],
  );

  async function handleDeleteTask(task) {
    const taskId = String(task?._id ?? task?.id ?? "");
    if (!taskId) throw new Error("Unable to identify this task.");

    await deleteTask(taskId);
    setTasks((current) =>
      current.filter((item) => String(item._id ?? item.id) !== taskId),
    );
    setError("");
  }

  async function handleUpdateTaskStatus(taskId, status) {
    setError("");
    setUpdatingTaskIds((current) => new Set(current).add(taskId));

    try {
      const updatedTask = await updateTaskStatus(taskId, status);
      setTasks((current) =>
        current.map((task) =>
          String(task._id ?? task.id) === taskId
            ? { ...task, status: updatedTask.status }
            : task,
        ),
      );
    } catch (updateError) {
      setError(updateError.message || "Unable to update task status.");
    } finally {
      setUpdatingTaskIds((current) => {
        const next = new Set(current);
        next.delete(taskId);
        return next;
      });
    }
  }

  return (
    <PageWrapper>
      <TaskHeader
        stats={employeeView ? employeeStats : undefined}
        employeeView={employeeView}
        onCreateTask={() => setIsCreateOpen(true)}
      />
      <TaskTable
        tasks={tasks}
        loading={loading}
        error={error}
        updatingTaskIds={updatingTaskIds}
        onDeleteTask={employeeView ? undefined : handleDeleteTask}
        onUpdateTaskStatus={handleUpdateTaskStatus}
        employeeView={employeeView}
      />
      {isCreateOpen && (
        <TaskFormModal
          projects={projects}
          employees={employees}
          employeeView={employeeView}
          loading={isFormOptionsLoading}
          error={formError}
          saving={isSaving}
          onClose={() => {
            if (!isSaving) setIsCreateOpen(false);
          }}
          onSubmit={handleCreateTask}
        />
      )}
    </PageWrapper>
  );
}