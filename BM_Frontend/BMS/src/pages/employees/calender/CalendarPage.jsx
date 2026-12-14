import { useEffect, useMemo, useState } from "react";
import PageWrapper from "../../../components/PageWrapper.jsx";
import { getTasks } from "../../../services/adminService.js";
import CalendarGrid from "./CalendarGrid.jsx";
import CalendarToolbar from "./CalendarToolbar.jsx";
import DaySchedulePanel from "./DaySchedulePanel.jsx";
import UpcomingDeadlines from "./UpcomingDeadlines.jsx";
import {
  getUpcomingDeadlines,
  getMonthGrid,
  getWeekDays,
  taskToCalendarEvent,
  toDateKey,
} from "./calendarData.js";

export default function EmployeeCalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(
    () => {
      const today = new Date();
      return new Date(today.getFullYear(), today.getMonth(), 1);
    },
  );
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState("month");
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      setIsLoading(true);
      setError("");
      try {
        const result = await getTasks();
        if (!Array.isArray(result)) {
          throw new Error("The task service returned an invalid response.");
        }
        if (active) setTasks(result);
      } catch (fetchError) {
        console.error("Error fetching employee calendar tasks:", fetchError);
        if (active) {
          setError(fetchError.message || "Unable to load calendar tasks.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadTasks();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const todayKey = toDateKey(new Date());
  const events = useMemo(
    () => tasks.map(taskToCalendarEvent).filter(Boolean),
    [tasks],
  );
  const upcomingDeadlines = useMemo(
    () => getUpcomingDeadlines(tasks),
    [tasks],
  );
  const selectedDateKey = toDateKey(selectedDate);

  const eventsByDate = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const list = map.get(event.date) || [];
      list.push(event);
      map.set(event.date, list);
    });
    return map;
  }, [events]);

  const monthPrefix = `${currentMonth.getFullYear()}-${String(
    currentMonth.getMonth() + 1,
  ).padStart(2, "0")}`;

  const monthEventCount = useMemo(
    () =>
      events.filter((event) => event.date.startsWith(monthPrefix)).length,
    [events, monthPrefix],
  );

  const days = useMemo(() => {
    if (viewMode === "week") {
      return getWeekDays(selectedDate);
    }
    return getMonthGrid(currentMonth.getFullYear(), currentMonth.getMonth());
  }, [currentMonth, selectedDate, viewMode]);

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
      }).format(viewMode === "week" ? selectedDate : currentMonth),
    [currentMonth, selectedDate, viewMode],
  );

  const selectedDayEvents = eventsByDate.get(selectedDateKey) || [];

  function handlePrev() {
    if (viewMode === "week") {
      const prevWeek = new Date(selectedDate);
      prevWeek.setDate(selectedDate.getDate() - 7);
      setSelectedDate(prevWeek);
      setCurrentMonth(new Date(prevWeek.getFullYear(), prevWeek.getMonth(), 1));
      return;
    }
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  }

  function handleNext() {
    if (viewMode === "week") {
      const nextWeek = new Date(selectedDate);
      nextWeek.setDate(selectedDate.getDate() + 7);
      setSelectedDate(nextWeek);
      setCurrentMonth(new Date(nextWeek.getFullYear(), nextWeek.getMonth(), 1));
      return;
    }
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  }

  function handleToday() {
    const today = new Date();
    setSelectedDate(today);
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  }

  function handleSelectDate(date) {
    setSelectedDate(date);
    if (date.getMonth() !== currentMonth.getMonth() || date.getFullYear() !== currentMonth.getFullYear()) {
      setCurrentMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }
  }

  return (
    <PageWrapper className="p-0! bg-transparent! gap-5!">
      <CalendarToolbar
        monthLabel={monthLabel}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        monthEventCount={monthEventCount}
      />
      {isLoading && (
        <p role="status" className="text-sm text-slate-500">
          Loading calendar tasks...
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <CalendarGrid
            days={days}
            viewMode={viewMode}
            todayKey={todayKey}
            selectedDateKey={selectedDateKey}
            eventsByDate={eventsByDate}
            onSelectDate={handleSelectDate}
          />
        </div>

        <aside className="flex flex-col gap-5 lg:col-span-4">
          <DaySchedulePanel
            selectedDate={selectedDate}
            isToday={selectedDateKey === todayKey}
            events={selectedDayEvents}
          />
          <UpcomingDeadlines deadlines={upcomingDeadlines} />
        </aside>
      </div>
    </PageWrapper>
  );
}
