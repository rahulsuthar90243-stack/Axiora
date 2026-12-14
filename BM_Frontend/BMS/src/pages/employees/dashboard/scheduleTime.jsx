import { Link } from "react-router-dom";

const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";

const card = {
  background: "#fff",
  border: "1px solid #dfe1ea",
  borderRadius: 12,
  padding: "16px",
  fontFamily: FONT,
  color: "#14172b",
  minHeight: 140,
};

function ScheduleCard({ events, compactEmpty }) {
  return (
    <section
      style={{ ...card, minHeight: compactEmpty && events.length === 0 ? 104 : 150 }}
      aria-labelledby="schedule-title"
    >
      <header className="flex items-center justify-between">
        <h2 id="schedule-title" style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}>
          Today's schedule
        </h2>
        <Link to="/employee/calendar" style={{ fontSize: 11, fontWeight: 700, color: "#1b4fd8", textDecoration: "none" }}>
          Calendar
        </Link>
      </header>

      <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "grid", gap: 9 }}>
        {events.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between"
            style={{
              background: "#f1f1fb",
              border: "1px solid #dcdcf0",
              borderRadius: 10,
              padding: "9px 11px",
              gap: 9,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{e.title}</div>
              <div style={{ fontSize: 10.5, color: "#4b5068", marginTop: 2 }}>
                {e.time}·{e.place}
              </div>
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: e.soon ? 700 : 500,
                color: e.soon ? "#1b4fd8" : "#5b6075",
                whiteSpace: "nowrap",
              }}
            >
              {e.when}
            </span>
          </li>
        ))}
        {events.length === 0 && (
          <li style={{ padding: "12px 0", fontSize: 12, color: "#5b6075" }}>
            No schedule events available.
          </li>
        )}
      </ul>
    </section>
  );
}

function TimeCard({ data, compactEmpty }) {
  const total = data.reduce((sum, d) => sum + d.hours, 0);
  const max = Math.max(1, ...data.map((d) => d.hours));
  const CHART_H = 50;

  return (
    <section
      style={{ ...card, minHeight: compactEmpty && data.length === 0 ? 104 : 150 }}
      aria-labelledby="time-title"
    >
      <header className="flex items-start justify-between">
        <div>
          <h2 id="time-title" style={{ margin: 0, fontSize: 18, fontWeight: 600, letterSpacing: "-0.01em" }}>
            Time tracking
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 11, color: "#4b5068" }}>Logged hours this week</p>
        </div>
        <span style={{ fontSize: 16, fontWeight: 700 }}>
          {data.length ? `${total}h` : "—"}
        </span>
      </header>

      {data.length ? (
        <>
          <div
            className="flex items-end"
            style={{ gap: 7, marginTop: 20, height: CHART_H }}
            role="img"
            aria-label={`Hours logged per day, ${total} total`}
          >
            {data.map((d) => (
              <div
                key={d.day}
                title={`${d.day}: ${d.hours}h`}
                style={{
                  flex: 1,
                  height: Math.max((d.hours / max) * CHART_H, 8),
                  background: d.weekend ? "#a3b8fb" : "#1f5bff",
                  borderRadius: 6,
                }}
              />
            ))}
          </div>

          <div className="flex" style={{ gap: 7, marginTop: 6 }}>
            {data.map((d) => (
              <span key={d.day} style={{ flex: 1, textAlign: "center", fontSize: 11, color: "#4b5068" }}>
                {d.day}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p style={{ margin: "18px 0 0", fontSize: 12, color: "#5b6075" }}>
          No time log data available.
        </p>
      )}
    </section>
  );
}

export default function ScheduleAndTime({
  events = [],
  hours = [],
  compactEmpty = false,
}) {
  return (
    <div className="grid w-full gap-3">
      <ScheduleCard events={events} compactEmpty={compactEmpty} />
      <TimeCard data={hours} compactEmpty={compactEmpty} />
    </div>
  );
}