import { useEffect, useRef, useState } from "react";

// Chart geometry (SVG user units; the SVG scales to its container width)
const INITIAL_WIDTH = 520;
const H = 250;
const PAD = { top: 12, right: 24, bottom: 34, left: 46 };
const TICKS = [0, 25, 50, 75, 100];

const ACTUAL = "#2563eb"; // blue-600
const PLANNED = "#93a8f8";

export default function WeeklyProgressTrend({ data }) {
  const chartContainerRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(INITIAL_WIDTH);
  const {
    title,
    subtitle,
    badge,
    badgeClassName = "bg-emerald-100 text-emerald-900",
    badgeDotClassName = "bg-emerald-600",
    activeProjects,
    points = [],
    hasData,
  } = data;

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(([entry]) => {
      setChartWidth(Math.max(Math.round(entry.contentRect.width), 320));
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const innerW = chartWidth - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (i) => PAD.left + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v) => PAD.top + innerH - (v / 100) * innerH;

  const linePath = (key) =>
    points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join(" ");

  const areaPath =
    `${linePath("actual")} L${x(points.length - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z`;

  return (
    <section className="w-full rounded-2xl border border-slate-300/70 bg-white p-6 font-sans text-slate-900">
      <h2 className="text-xl font-semibold leading-tight tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

      <span className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${badgeClassName}`}>
        <span className={`h-2 w-2 rounded-full ${badgeDotClassName}`} />
        {badge}
      </span>

      {hasData && points.length > 0 ? (
        <div ref={chartContainerRef} className="mt-6 w-full">
          <svg
            viewBox={`0 0 ${chartWidth} ${H}`}
            className="block h-[250px] w-full"
            role="img"
            aria-label="Line chart comparing actual task completion with the planned due-date baseline by week"
          >
          {/* Grid + y-axis labels */}
          {TICKS.map((t) => (
            <g key={t}>
              <line
                x1={PAD.left}
                x2={chartWidth - PAD.right}
                y1={y(t)}
                y2={y(t)}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 10}
                y={y(t)}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize="11"
                fill="#64748b"
              >
                {t}%
              </text>
            </g>
          ))}

          {/* Area under actual */}
          <path d={areaPath} fill={ACTUAL} fillOpacity="0.08" />

          {/* Planned baseline */}
          <path
            d={linePath("planned")}
            fill="none"
            stroke={PLANNED}
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Actual delivery */}
          <path
            d={linePath("actual")}
            fill="none"
            stroke={ACTUAL}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle key={p.label} cx={x(i)} cy={y(p.actual)} r="4" fill={ACTUAL}>
              <title>{`${p.label}: ${p.actual}% actual, ${p.planned}% planned`}</title>
            </circle>
          ))}

          {/* x-axis labels */}
          {points.map((p, i) => (
            <text
              key={p.label}
              x={x(i)}
              y={H - 10}
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              {p.label}
            </text>
          ))}
          </svg>
        </div>
      ) : (
        <p className="mt-6 flex h-48 items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">
          No task history available for this trend.
        </p>
      )}

      {/* Legend */}
      <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-600">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: ACTUAL }} />
            Actual delivery
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: PLANNED }} />
            Planned baseline
          </span>
        </div>
        <span>{activeProjects} active projects</span>
      </div>
    </section>
  );
}