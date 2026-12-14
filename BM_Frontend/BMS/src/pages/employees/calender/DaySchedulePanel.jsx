import { EVENT_CATEGORIES } from "./calendarData.js";

export default function DaySchedulePanel({
  selectedDate,
  isToday,
  events,
}) {
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(selectedDate);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {formattedDate}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {events.length} {events.length === 1 ? "event" : "events"} scheduled
          </p>
        </div>
        {isToday && (
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-600">
            Today
          </span>
        )}
      </header>

      {events.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-400">
          No events scheduled for this day
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {events.map((event) => {
            const style =
              EVENT_CATEGORIES[event.category] || EVENT_CATEGORIES.deadline;

            return (
              <li
                key={event.id}
                className={`rounded-xl p-3.5 ${style.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[11px] font-semibold ${style.timeText}`}>
                    {event.time}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${style.badgeClass}`}
                  >
                    {style.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {event.title}
                </p>
                {event.meta && (
                  <p className="mt-0.5 text-xs text-slate-500">{event.meta}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
