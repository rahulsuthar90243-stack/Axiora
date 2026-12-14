import { useEffect, useState } from "react";
import { LoaderCircle, X } from "lucide-react";

const EMPTY_FORM = {
  title: "",
  description: "",
  projectId: "",
  assignee: "",
  priority: "medium",
  status: "todo",
  dueDate: "",
};

const getId = (value) =>
  typeof value === "string" ? value : String(value?._id ?? value?.id ?? "");

const getName = (person) =>
  person?.username || person?.name || person?.email || "Employee";

export default function TaskFormModal({
  projects,
  employees,
  loading,
  error,
  saving,
  employeeView = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!form.projectId && projects.length) {
      setForm((current) => ({ ...current, projectId: getId(projects[0]) }));
    }
  }, [form.projectId, projects]);

  const selectedProject = projects.find(
    (project) => getId(project) === form.projectId,
  );
  const projectMemberIds = new Set(
    (selectedProject?.members || []).map(getId).filter(Boolean),
  );
  const projectEmployees = employees.filter((employee) =>
    projectMemberIds.has(getId(employee)),
  );

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "projectId" ? { assignee: "" } : {}),
    }));
  }

  function submitForm(event) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-task-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2
              id="create-task-title"
              className="text-lg font-semibold text-slate-900"
            >
              Create task
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {employeeView
                ? "Create a task for yourself in one of your projects."
                : "Add work to a project and assign it to a team member."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close create task dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500" role="status">
            {employeeView
              ? "Loading your projects..."
              : "Loading projects and team members..."}
          </p>
        ) : (
          <form onSubmit={submitForm} className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Task title
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                required
                maxLength={200}
                autoFocus
                placeholder="What needs to be done?"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                rows={3}
                placeholder="Add any useful details."
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-normal outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Project
              <select
                name="projectId"
                value={form.projectId}
                onChange={updateField}
                required
                disabled={!projects.length}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:bg-slate-50"
              >
                <option value="">Select a project</option>
                {projects.map((project) => (
                  <option key={getId(project)} value={getId(project)}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              {!employeeView && (
                <label className="block text-sm font-medium text-slate-700">
                  Assignee
                  <select
                    name="assignee"
                    value={form.assignee}
                    onChange={updateField}
                    disabled={!projectEmployees.length}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:bg-slate-50"
                  >
                    <option value="">Unassigned</option>
                    {projectEmployees.map((employee) => (
                      <option key={getId(employee)} value={getId(employee)}>
                        {getName(employee)}
                      </option>
                    ))}
                  </select>
                  {selectedProject && projectEmployees.length === 0 && (
                    <span className="mt-1 block text-xs font-normal text-slate-400">
                      This project has no eligible employees to assign.
                    </span>
                  )}
                </label>
              )}

              <label className="block text-sm font-medium text-slate-700">
                Priority
                <select
                  name="priority"
                  value={form.priority}
                  onChange={updateField}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal capitalize outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>

              {!employeeView && (
                <label className="block text-sm font-medium text-slate-700">
                  Status
                  <select
                    name="status"
                    value={form.status}
                    onChange={updateField}
                    className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                  >
                    <option value="todo">To do</option>
                    <option value="in_progress">In progress</option>
                    <option value="done">Done</option>
                  </select>
                </label>
              )}

              <label className="block text-sm font-medium text-slate-700">
                Due date
                <input
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={updateField}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm font-normal outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                />
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}
            {!projects.length && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {employeeView
                  ? "You need to be assigned to a project before creating a task."
                  : "Create a project before adding a task."}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !projects.length}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {saving && <LoaderCircle className="size-4 animate-spin" />}
                {saving ? "Creating..." : "Create task"}
              </button>
            </div>
          </form>
        )}

        {error && loading && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}
