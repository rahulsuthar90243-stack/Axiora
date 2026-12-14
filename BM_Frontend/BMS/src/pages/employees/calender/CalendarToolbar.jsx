import { ChevronLeft, ChevronRight } from "lucide-react";

export default function CalendarToolbar({
  monthLabel,
  viewMode,
  onViewModeChange,
  onPrev,
  onNext,
  onToday,
  monthEventCount,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous period"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              Today
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next period"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:bg-slate-50"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <h1 className="ml-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {monthLabel}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
            <button
              type="button"
              onClick={() => onViewModeChange("month")}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                viewMode === "month"
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Month
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange("week")}
              className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition ${
                viewMode === "week"
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              Week
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          {monthEventCount} {monthEventCount === 1 ? "task" : "tasks"} due this month
        </p>
      </div>
    </div>
  );
}
