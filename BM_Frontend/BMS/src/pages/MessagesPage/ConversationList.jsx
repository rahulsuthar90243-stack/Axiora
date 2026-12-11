import { useState } from "react";
import { Search, Hash } from "lucide-react";

const tones = {
  green: "bg-emerald-100 text-emerald-900",
  pink: "bg-pink-100 text-pink-700",
  lavender: "bg-indigo-100 text-indigo-700",
  blue: "bg-blue-100 text-blue-700",
};

export default function ConversationList({
  conversations,
  activeId,
  onSelect,
  className = "flex",
  loading = false,
  emptyMessage = "",
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("All");

  const unreadCount = conversations.reduce((n, c) => n + (c.unread || 0), 0);

  const visible = conversations
    .filter((c) =>
      `${c.name} ${c.email}`.toLowerCase().includes(query.trim().toLowerCase())
    )
    .filter((c) =>
      tab === "Unread" ? c.unread > 0 : tab === "Channels" ? c.type === "channel" : true
    );

  return (
    <aside className={`min-h-0 flex-col border-r border-slate-200 ${className}`}>
      {/* Search + filters */}
      <div className="p-3.5 pb-3">
        <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-slate-400 focus-within:border-[#1f5eff]">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people or channels..."
            aria-label="Search people or channels"
            className="w-full bg-transparent text-[13px] text-slate-800 outline-none placeholder:text-slate-500"
          />
        </label>

        <div className="mt-3 flex items-center gap-2">
          {["All", "Unread", "Channels"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                tab === t ? "bg-indigo-50 text-[#1f5eff]" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {t}
              {t === "Unread" && (
                <span className="rounded-full bg-slate-200 px-1.5 text-[11px] text-slate-700">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation rows */}
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {loading && (
          <li className="px-4 py-6 text-center text-xs text-slate-500">
            Loading people...
          </li>
        )}
        {!loading && visible.length === 0 && (
          <li className="px-4 py-6 text-center text-xs leading-relaxed text-slate-500">
            {tab === "Channels"
              ? "Channels are not available in the messaging API."
              : tab === "Unread"
                ? "No unread messages."
                : query
                  ? "No matching people."
                  : emptyMessage || "No people are available to message."}
          </li>
        )}
        {!loading && visible.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              className={`cursor-pointer flex w-full items-center gap-3 border-t border-slate-100 px-3.5 py-3.5 text-left ${
                c.id === activeId ? "bg-[#f1f0fb]" : "hover:bg-slate-50"
              }`}
            >
              <div className="relative shrink-0">
                {c.type === "channel" ? (
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-50 text-[#1f5eff]">
                    <Hash size={16} />
                  </span>
                ) : (
                  <span className={`grid h-10 w-10 place-items-center rounded-full text-sm font-semibold ${tones[c.tone]}`}>
                    {c.initials}
                  </span>
                )}
                {c.online && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold">{c.name}</span>
                  <span className={`shrink-0 text-[11px] ${c.id === activeId ? "text-[#1f5eff]" : "text-slate-500"}`}>
                    {c.time}
                  </span>
                </div>
                <div className="mt-0.5 flex min-w-0 items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-xs text-slate-500">
                    {c.preview}
                  </p>
                  {c.unread > 0 && (
                    <span
                      className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold leading-none text-white"
                      aria-label={`${c.unread} unread messages`}
                    >
                      {c.unread > 99 ? "99+" : c.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}