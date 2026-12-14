import { EVENT_CATEGORIES } from "./calendarData.js";

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function CalendarGrid({
  days,
  viewMode,
  todayKey,
  selectedDateKey,
  eventsByDate,
  onSelectDate,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="border-r border-slate-100 py-2.5 text-center text-[11px] font-semibold tracking-wider text-slate-500 last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const isToday = day.key === todayKey;
          const isSelected = day.key === selectedDateKey;
          const dayEvents = (eventsByDate.get(day.key) || []).filter(
            (event) => viewMode === "week" || !event.hideInMonthCell,
          );
          const maxVisible = viewMode === "week" ? 8 : 3;
          const visibleEvents = dayEvents.slice(0, maxVisible);
          const extraCount = dayEvents.length - visibleEvents.length;

          return (
            <div
              key={day.key}
              role="button"
              tabIndex={0}
              onClick={() => onSelectDate(day.date)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelectDate(day.date);
                }
              }}
              className={`min-w-0 cursor-pointer border-b border-r border-slate-100 p-2 transition-colors last:border-r-0 ${
                viewMode === "week" ? "min-h-[340px]" : "min-h-[104px]"
              } ${
                isSelected
                  ? "bg-blue-50/40 ring-2 ring-inset ring-blue-500"
                  : "hover:bg-slate-50/70"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isToday
                      ? "bg-blue-600 text-white"
                      : day.inCurrentMonth
                        ? "text-slate-700"
                        : "text-slate-400"
                  }`}
                >
                  {day.dayNumber}
                </span>
                {isToday && (
                  <span className="text-[11px] font-semibold text-blue-600">
                    Today
                  </span>
                )}
              </div>

              <div className="space-y-1">
                {visibleEvents.map((event) => {
                  const style =
                    EVENT_CATEGORIES[event.category] || EVENT_CATEGORIES.deadline;
                  const pillStyle =
                    event.primary && isSelected ? style.selectedPill : style.pill;

                  return (
                    <div
                      key={event.id}
                      title={`${event.title} (${event.time})`}
                      className={`truncate rounded px-1.5 py-0.5 text-[11px] font-medium ${pillStyle}`}
                    >
                      {viewMode === "week" ? event.title : event.shortTitle || event.title}
                    </div>
                  );
                })}
                {extraCount > 0 && (
                  <p className="px-1 text-[10px] font-medium text-slate-400">
                    +{extraCount} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
