import { Link } from "react-router-dom";

const FONT =
  "'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif";

function TicketIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#2748c8"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8z" />
      <path d="M9 9v.01M9 12v.01M9 15v.01" />
    </svg>
  );
}

function initial(name) {
  return name.trim().charAt(0).toUpperCase();
}

export default function TicketsAndMessages({
  tickets = [],
  messages = [],
  messageError = "",
}) {
  return (
    <section
      className="w-full sm:min-h-[200px]"
      aria-labelledby="tm-title"
      style={{
        background: "#fff",
        border: "1px solid #dfe1ea",
        borderRadius: 14,
        padding: "18px",
        fontFamily: FONT,
        color: "#14172b",
      }}
    >
      <header className="flex items-start justify-between" style={{ gap: 16 }}>
        <div>
          <h2
            id="tm-title"
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "-0.01em",
            }}
          >
            Tickets &amp; messages
          </h2>
          <p style={{ margin: "5px 0 0", fontSize: 12, color: "#4b5068" }}>
            Assigned support items and latest manager notes
          </p>
        </div>
        <Link
          to="/employee/messages"
          style={{
            marginTop: 6,
            fontSize: 11,
            fontWeight: 700,
            color: "#1b4fd8",
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          Open inbox
        </Link>
      </header>

      {messageError && (
        <p
          role="alert"
          style={{ marginTop: 16, fontSize: 12, color: "#b42318" }}
        >
          {messageError}
        </p>
      )}

      <div style={{ marginTop: 18, display: "grid", gap: 9 }}>
        {tickets.map((t) => (
          <div
            key={t.id}
            className="flex items-center"
            style={{
              gap: 12,
              background: "#f1f1fb",
              border: "1px solid #dcdcf0",
              borderRadius: 10,
              padding: "10px 12px",
            }}
          >
            <TicketIcon />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>
                {t.reference || "Ticket"} · {t.title}
              </div>
              <div style={{ fontSize: 11, color: "#4b5068", marginTop: 2 }}>
                {t.priority}·{t.sla}
              </div>
            </div>
            <Link
              to="/employee/tickets"
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#1b4fd8",
                textDecoration: "none",
              }}
            >
              Open
            </Link>
          </div>
        ))}

        {messages.map((m) => (
          <div
            key={m.id}
            className="flex items-start"
            style={{
              gap: 14,
              background: "#fff",
              border: "1px solid #dfe1ea",
              borderRadius: 10,
              padding: "9px 12px",
            }}
          >
            <div
              aria-hidden="true"
              className="flex items-center justify-center"
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "#0e1224",
                color: "#fff",
                fontSize: 13,
                fontWeight: 700,
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              {initial(m.sender)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                className="flex items-center justify-between"
                style={{ gap: 12 }}
              >
                <span style={{ fontSize: 12, fontWeight: 700 }}>
                  {m.sender}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: "#4b5068",
                    whiteSpace: "nowrap",
                  }}
                >
                  {m.time}
                </span>
              </div>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 11,
                  color: "#3a3f55",
                  lineHeight: 1.4,
                }}
              >
                {m.text}
              </p>
            </div>
          </div>
        ))}
        {tickets.length === 0 && messages.length === 0 && (
          <p style={{ padding: "14px 0", fontSize: 12, color: "#5b6075" }}>
            No assigned tickets or recent messages.
          </p>
        )}
      </div>
    </section>
  );
}
