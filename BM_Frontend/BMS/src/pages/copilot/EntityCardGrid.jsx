import { Folder, User } from "lucide-react";

const BADGE_STYLES = {
  open: "bg-sky-100/80 text-sky-700",
  in_progress: "bg-violet-100/80 text-violet-700",
  "in progress": "bg-violet-100/80 text-violet-700",
  in_review: "bg-amber-100/80 text-amber-700",
  "in review": "bg-amber-100/80 text-amber-700",
  overdue: "bg-rose-100/80 text-rose-700",
  done: "bg-emerald-100/80 text-emerald-700",
  completed: "bg-emerald-100/80 text-emerald-700",
  closed: "bg-slate-100 text-slate-600",
};

const PRIORITY_STYLES = {
  high: "font-medium text-rose-700",
  urgent: "font-medium text-rose-700",
  critical: "font-medium text-rose-700",
  medium: "font-medium text-amber-700",
  low: "font-medium text-slate-700",
};

function formatStatusLabel(status) {
  if (!status) return "";
  return String(status)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatPriorityLabel(priority) {
  if (!priority) return "";
  const lower = String(priority).trim().toLowerCase();
  const label = lower.charAt(0).toUpperCase() + lower.slice(1);
  return label.includes("priority") ? label : `${label} priority`;
}

function formatDueDate(dueDate) {
  if (!dueDate) return "No due date";
  const parsed = new Date(dueDate);
  if (Number.isNaN(parsed.getTime())) return String(dueDate);
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDisplayValue(value, fallback) {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (value && typeof value === "object") {
    return (
      value.name ||
      value.username ||
      value.title ||
      value.companyName ||
      value.email ||
      fallback
    );
  }
  return fallback;
}

function normalizeItem(item) {
  const rawStatus = item.status || "";
  const dueDate = item.dueDate || item.due_date;
  const statusKey = String(rawStatus).trim().toLowerCase().replace(/[\s-]+/g, "_");
  const resolvedStatuses = ["resolved", "closed", "done", "completed"];
  const parsedDueDate = dueDate ? new Date(dueDate) : null;
  const isPastDue =
    parsedDueDate &&
    !Number.isNaN(parsedDueDate.getTime()) &&
    parsedDueDate < new Date() &&
    !resolvedStatuses.includes(statusKey);
  const isOverdue = Boolean(item.isOverdue ?? item.overdue ?? isPastDue);
  const badges = Array.isArray(item.badges)
    ? [...item.badges]
    : [
        ...(rawStatus ? [formatStatusLabel(rawStatus)] : []),
      ];
  if (isOverdue && !badges.some((badge) => String(badge).toLowerCase() === "overdue")) {
    badges.push("Overdue");
  }

  const priorityKey = String(item.priority || "")
    .trim()
    .toLowerCase();

  return {
    id: item.id ?? item._id ?? item.title ?? item.name,
    title: item.title || item.name || "Untitled",
    description: item.description || "",
    badges,
    isOverdue,
    project: getDisplayValue(
      item.project || item.projectName || item.module,
      "General",
    ),
    priorityLabel: formatPriorityLabel(item.priority),
    priorityClass: PRIORITY_STYLES[priorityKey] || "font-medium text-slate-600",
    assignee: getDisplayValue(
      item.assignee || item.assignedTo || item.owner,
      "Unassigned",
    ),
    dueDateLabel: formatDueDate(dueDate),
  };
}

/**
 * Renders a responsive 2-column grid of structured entity cards (e.g., tickets, tasks, projects).
 */
export default function EntityCardGrid({ items = [], onItemClick }) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
      {items.map((rawItem, index) => {
        const card = normalizeItem(rawItem);
        const clickable = typeof onItemClick === "function";

        return (
          <div
            key={card.id || index}
            onClick={clickable ? () => onItemClick(rawItem) : undefined}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            onKeyDown={
              clickable
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onItemClick(rawItem);
                    }
                  }
                : undefined
            }
            className={`flex flex-col justify-between rounded-xl border p-4 transition ${
              card.isOverdue
                ? "border-rose-200 bg-rose-50/20"
                : "border-slate-200 bg-slate-50/30"
            } ${clickable ? "cursor-pointer hover:border-slate-300 hover:shadow-xs" : ""}`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold leading-snug text-slate-900">
                  {card.title}
                </h4>

                {card.badges.length > 0 && (
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                    {card.badges.map((badge) => {
                      const key = String(badge).trim().toLowerCase();
                      const tone =
                        BADGE_STYLES[key] || "bg-slate-100 text-slate-700";
                      return (
                        <span
                          key={badge}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tone}`}
                        >
                          {badge}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {card.description && (
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {card.description}
                </p>
              )}
            </div>

            <div
              className={`mt-3.5 space-y-1.5 border-t pt-3 text-xs ${
                card.isOverdue ? "border-rose-100" : "border-slate-200/80"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-600">
                  <Folder
                    className="size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">{card.project}</span>
                </span>

                {card.priorityLabel && (
                  <span className={`shrink-0 ${card.priorityClass}`}>
                    {card.priorityLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-500">
                  <User
                    className="size-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">{card.assignee}</span>
                </span>

                <span
                  className={`shrink-0 ${
                    card.isOverdue
                      ? "font-medium text-rose-700"
                      : "text-slate-500"
                  }`}
                >
                  {card.dueDateLabel}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
