import { Link } from "react-router-dom";

const BADGE = {
  "At Risk": { bg: "#fde2e2", fg: "#b42318" },
  "On Track": { bg: "#dcf7e6", fg: "#18794e" },
};

const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";

export default function MyProjects({ projects = [], loading = false }) {
  return (
    <section
      className="w-full md:min-h-[200px]"
      aria-labelledby="projects-title"
      style={{
        background: "#fff",
        border: "1px solid #dfe1ea",
        borderRadius: 14,
        padding: "18px 18px 14px",
        fontFamily: FONT,
        color: "#14172b",
      }}
    >
      <header className="flex items-start justify-between" style={{ gap: 16 }}>
        <div>
          <h2 id="projects-title" style={{ margin: 0, fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em" }}>
            My projects
          </h2>
          <p style={{ margin: "5px 0 0", fontSize: 12, color: "#4b5068" }}>
            Active workspaces you contribute to
          </p>
        </div>
        <Link
          to="/employee/projects"
          style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: "#1b4fd8", textDecoration: "none", whiteSpace: "nowrap" }}
        >
          View all →
        </Link>
      </header>

      <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0 }}>
        {projects.map((p, i) => {
          const badge = BADGE[p.status];
          return (
            <li
              key={p.id}
              className="flex items-center"
              style={{
                gap: 10,
                flexWrap: "wrap",
                padding: "10px 0",
                borderTop: i === 0 ? "none" : "1px solid #e9ebf1",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: "#4b5068", marginTop: 3 }}>
                  {p.tasks} {p.tasks === 1 ? "task" : "tasks"} assigned·Due {p.due}
                </div>
              </div>

              <span
                style={{
                  background: badge.bg,
                  color: badge.fg,
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 9px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                }}
              >
                {p.status}
              </span>

              <span
                style={{ width: 40, textAlign: "right", fontSize: 12, fontWeight: 700 }}
                aria-label={`${p.progress} percent complete`}
              >
                {p.progress}%
              </span>
              <div
                role="progressbar"
                aria-label={`Your assigned task progress for ${p.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={p.progress}
                style={{
                  width: "100%",
                  height: 6,
                  marginTop: 6,
                  overflow: "hidden",
                  borderRadius: 999,
                  background: "#eef0f6",
                }}
              >
                <div
                  style={{
                    width: `${p.progress}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: p.status === "At Risk" ? "#f87171" : "#2563eb",
                  }}
                />
              </div>
            </li>
          );
        })}
        {projects.length === 0 && (
          <li style={{ padding: "16px 0", fontSize: 12, color: "#5b6075" }}>
            {loading ? "Loading projects..." : "No active projects."}
          </li>
        )}
      </ul>
    </section>
  );
}