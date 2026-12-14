export const EVENT_CATEGORIES = {
  deadline: {
    label: "Task deadlines",
    badge: "Deadline",
    dot: "bg-rose-500",
    pill: "bg-rose-50 text-rose-700 border border-rose-100",
    selectedPill: "bg-rose-600 text-white",
    card: "bg-rose-50/70 border border-rose-100",
    timeText: "text-rose-600",
    badgeClass: "bg-rose-100 text-rose-700",
  },
};

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTaskDateKey(dueDate) {
  if (!dueDate) return null;
  const dateValue = String(dueDate);
  const dateKey = dateValue.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (dateKey) return dateKey;

  const parsedDate = new Date(dueDate);
  return Number.isNaN(parsedDate.getTime())
    ? null
    : parsedDate.toISOString().slice(0, 10);
}

function getTaskStatusLabel(status) {
  const labels = {
    todo: "To Do",
    in_progress: "In Progress",
    done: "Done",
  };
  return labels[status] || "Task";
}

export function taskToCalendarEvent(task) {
  const date = getTaskDateKey(task.dueDate);
  if (!date) return null;

  const title = task.title || "Untitled task";
  const meta = [task.project?.name, getTaskStatusLabel(task.status)]
    .filter(Boolean)
    .join(" · ");

  return {
    id: task._id || task.id,
    date,
    shortTitle: title.length > 14 ? `${title.slice(0, 12)}...` : title,
    title,
    time: "Due date",
    meta,
    category: "deadline",
    filterKey: "deadline",
  };
}

export function getUpcomingDeadlines(tasks, today = new Date()) {
  const todayKey = toDateKey(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = toDateKey(tomorrow);
  const weekEnd = new Date(today);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekEndKey = toDateKey(weekEnd);

  return tasks
    .filter((task) => task.status !== "done")
    .map((task) => {
      const date = getTaskDateKey(task.dueDate);
      if (!date || date < todayKey || date > weekEndKey) return null;

      const dateParts = date.split("-").map(Number);
      const dueDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
      const dueLabel =
        date === todayKey
          ? "Today"
          : date === tomorrowKey
            ? "Tomorrow"
            : new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
              }).format(dueDate);

      return {
        id: task._id || task.id,
        title: task.title || "Untitled task",
        status: getTaskStatusLabel(task.status),
        dueLabel,
        badgeClass:
          date === todayKey
            ? "bg-rose-50 text-rose-600"
            : "bg-slate-100 text-slate-600",
        date,
      };
    })
    .filter(Boolean)
    .sort((first, second) => first.date.localeCompare(second.date));
}

export function getMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const startDate = new Date(year, month, 1 - startOffset);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return {
      date,
      key: toDateKey(date),
      dayNumber: date.getDate(),
      inCurrentMonth: date.getMonth() === month,
    };
  });
}

export function getWeekDays(anchorDate) {
  const offset = (anchorDate.getDay() + 6) % 7;
  const monday = new Date(anchorDate);
  monday.setDate(anchorDate.getDate() - offset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return {
      date,
      key: toDateKey(date),
      dayNumber: date.getDate(),
      inCurrentMonth: date.getMonth() === anchorDate.getMonth(),
    };
  });
}
