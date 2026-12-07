import { useCallback, useEffect, useState } from "react";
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

export default function TaskPage() {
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

    Promise.all([getProjects(), getCompanyEmployees()])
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
  }, [isCreateOpen]);

  const handleCreateTask = useCallback(
    async (form) => {
      setIsSaving(true);
      setFormError("");
      try {
        const createdTask = await createTask(form.projectId, {
          title: form.title,
          description: form.description,
          assignee: form.assignee || undefined,
          priority: form.priority,
          status: form.status,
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
            assignee: assignee || null,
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
    [employees, projects],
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
      <TaskHeader onCreateTask={() => setIsCreateOpen(true)} />
      <TaskTable
        tasks={tasks}
        loading={loading}
        error={error}
        updatingTaskIds={updatingTaskIds}
        onDeleteTask={handleDeleteTask}
        onUpdateTaskStatus={handleUpdateTaskStatus}
      />
      {isCreateOpen && (
        <TaskFormModal
          projects={projects}
          employees={employees}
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