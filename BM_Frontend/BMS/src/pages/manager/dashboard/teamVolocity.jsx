import { useState } from "react";

const DEFAULT_DATA = [
  { week: "W1", completed: 14, planned: 18 },
  { week: "W2", completed: 19, planned: 18 },
  { week: "W3", completed: 16, planned: 20 },
  { week: "W4", completed: 22, planned: 20 },
  { week: "W5", completed: 18, planned: 22 },
  { week: "W6", completed: 25, planned: 22 },
];

const TICKS = [0, 7, 14, 21, 28];

export default function TeamVelocity({
  data = DEFAULT_DATA,
  title = "Team velocity",
  subtitle = "Completed vs. planned tasks per sprint",
  activeLabel = "Sprint 6 active",
  activeWeek = "W6",
  rangeLabel = "Weeks 1–6",
  max = 28,
}) {
  const [hovered, setHovered] = useState(null);

  return (
    <section
      className="flex h-full w-full flex-col rounded-xl border border-slate-200 bg-white p-6 font-sans shadow-sm"
      style={{ fontFamily: "Inter, system-ui, -apple-system, sans-serif" }}
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          {activeLabel}
        </span>
      </header>

      {/* Chart */}
      <div className="relative mt-6 flex flex-1" style={{ minHeight: 220 }}>
        {/* Y axis labels */}
        <div className="relative w-9 shrink-0">
          {TICKS.map((t) => (
            <span
              key={t}
              className="absolute left-0 -translate-y-1/2 text-xs text-slate-400"
              style={{ bottom: `${(t / max) * 100}%`, top: "auto", transform: "translateY(50%)" }}
            >
              {t}
            </span>
          ))}
        </div>

        {/* Plot area */}
        <div className="relative flex-1">
          {/* Gridlines */}
          {TICKS.map((t) => (
            <div
              key={t}
              className="absolute left-0 right-0 border-t border-slate-100"
              style={{ bottom: `${(t / max) * 100}%` }}
            />
          ))}

          {data.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="rounded-lg bg-slate-50/90 px-3 py-1.5 text-xs text-slate-400">
                No sprint velocity data available yet
              </p>
            </div>
          ) : (
            <div className="absolute inset-0 flex">
              {data.map((d) => (
                <div
                  key={d.week}
                  className="relative flex flex-1 items-end justify-center gap-1.5"
                  onMouseEnter={() => setHovered(d.week)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <div
                    className="w-[22px] rounded-t-md bg-blue-600 transition-opacity"
                    style={{
                      height: `${(d.completed / max) * 100}%`,
                      opacity: hovered && hovered !== d.week ? 0.5 : 1,
                    }}
                    title={`Completed: ${d.completed}`}
                  />
                  <div
                    className="w-[22px] rounded-t-md bg-blue-200 transition-opacity"
                    style={{
                      height: `${(d.planned / max) * 100}%`,
                      opacity: hovered && hovered !== d.week ? 0.5 : 1,
                    }}
                    title={`Planned: ${d.planned}`}
                  />

                  {hovered === d.week && (
                    <div
                      className="pointer-events-none absolute z-10 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg"
                      style={{
                        bottom: `${(Math.max(d.completed, d.planned) / max) * 100 + 4}%`,
                      }}
                    >
                      <div className="font-medium">{d.week}</div>
                      <div className="text-slate-300">Completed: {d.completed}</div>
                      <div className="text-slate-300">Planned: {d.planned}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* X axis labels */}
      {data.length > 0 && (
        <div className="flex pl-9">
          {data.map((d) => (
            <span
              key={d.week}
              className={`flex-1 pt-3 text-center text-xs ${
                d.week === activeWeek ? "font-semibold text-blue-600" : "text-slate-400"
              }`}
            >
              {d.week}
            </span>
          ))}
        </div>
      )}

      {/* Legend */}
      <footer className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
            Completed
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-200" />
            Planned
          </span>
        </div>
        <span className="text-slate-400">{rangeLabel}</span>
      </footer>
    </section>
  );
}