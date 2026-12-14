import { useState } from "react";
import { Link } from "react-router-dom";

const FILTERS = ["All", "In Progress", "Overdue"];

const BADGE = {
  Overdue: { bg: "#fde2e2", fg: "#b42318" },
  "In Review": { bg: "#e6edfb", fg: "#2f55c9" },
  "In Progress": { bg: "#ebeaf8", fg: "#3b3fb0" },
  "To Do": { bg: "#efeff4", fg: "#4b4f63" },
};

export default function MyTasks({
  tasks = [],
  totalOpen = tasks.length,
  onComplete,
  loading = false,
}) {
  const [filter, setFilter] = useState("All");

  const visible = tasks.filter((t) => filter === "All" || t.status === filter);

  return (
    <section
      className={`w-full ${tasks.length ? "md:min-h-[304px]" : "md:min-h-[250px]"}`}
      style={{
        background: "#fff",
        border: "1px solid #e3e5ec",
        borderRadius: 14,
        padding: "18px 18px 14px",
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
        color: "#14172b",
      }}
    >
      <header className="flex flex-wrap items-start justify-between" style={{ gap: 8 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, letterSpacing: "-0.01em" }}>My tasks</h2>
          <p style={{ margin: "5px 0 0", fontSize: 12, color: "#5b6075" }}>
            Assigned work items ordered by due date
          </p>
        </div>

        <div role="tablist" aria-label="Filter tasks" className="flex flex-wrap items-center" style={{ gap: 4 }}>
          {FILTERS.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f)}
                style={{
                  border: 0,
                  cursor: "pointer",
                  padding: "5px 9px",
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "inherit",
                  background: active ? "#e8edfc" : "transparent",
                  color: active ? "#2748c8" : "#4b5068",
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </header>

      <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0 }}>
        {visible.map((t, i) => {
          const badge = BADGE[t.status];
          const overdue = t.status === "Overdue";
          return (
            <li
              key={t.id}
              className="flex items-center"
              style={{
                gap: 10,
                flexWrap: "wrap",
                padding: "12px 0",
                borderTop: i === 0 ? "none" : "1px solid #e9ebf1",
              }}
            >
              <input
                type="checkbox"
                checked={false}
                disabled={!onComplete}
                onChange={() => onComplete?.(t.id)}
                aria-label={`Mark ${t.title} complete`}
                style={{ width: 18, height: 18, accentColor: "#2748c8", cursor: onComplete ? "pointer" : "default", flexShrink: 0 }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#14172b",
                  }}
                >
                  {t.title}
                </div>
                <div style={{ fontSize: 11, color: "#5b6075", marginTop: 3 }}>
                  {t.reference || "Task"} · {t.project}
                </div>
              </div>

              <span
                style={{
                  background: badge.bg,
                  color: badge.fg,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                }}
              >
                {t.status}
              </span>

              <span
                style={{
                  width: 54,
                  textAlign: "right",
                  fontSize: 11,
                  fontWeight: 500,
                  color: overdue ? "#c0262d" : "#4b5068",
                  whiteSpace: "nowrap",
                }}
              >
                {t.due}
              </span>
            </li>
          );
        })}

        {visible.length === 0 && (
          <li style={{ padding: "24px 0", textAlign: "center", fontSize: 14, color: "#5b6075" }}>
            {loading ? "Loading tasks..." : "No tasks match this filter."}
          </li>
        )}
      </ul>

      <footer
        className="flex flex-wrap items-center justify-between"
        style={{ borderTop: "1px solid #e9ebf1", marginTop: 2, paddingTop: 12, gap: 8 }}
      >
        <span style={{ fontSize: 11, color: "#5b6075" }}>
          Showing {visible.length} of {totalOpen} open tasks
        </span>
        <Link
          to="/employee/tasks"
          style={{ fontSize: 12, fontWeight: 700, color: "#2748c8", textDecoration: "none" }}
        >
          View all tasks →
        </Link>
      </footer>
    </section>
  );
}