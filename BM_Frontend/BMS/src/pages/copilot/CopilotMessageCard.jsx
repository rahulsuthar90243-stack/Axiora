import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Folder,
  RotateCcw,
  Sparkles,
  Bot,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  UsersRound,
  Wallet,
  Zap,
} from "lucide-react";
import EntityCardGrid from "./EntityCardGrid";

const TAG_STYLES = {
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
};

function getTagIcon(label) {
  const lower = label.toLowerCase();
  if (lower.includes("ticket")) return Ticket;
  if (lower.includes("finance")) return Wallet;
  if (lower.includes("employee")) return UsersRound;
  return Folder;
}

export default function CopilotMessageCard({
  message,
  userInitial,
  isCopied,
  isSaved,
  feedback,
  onCopy,
  onToggleConfirm,
  onRegenerate,
  onFeedback,
  onSaveToProject,
}) {
  if (message.role === "user") {
    return (
      <div className="flex items-start justify-end gap-3">
        <div className="max-w-xl rounded-2xl bg-blue-600 px-4 py-3 text-sm leading-relaxed text-white shadow-xs">
          {message.text}
        </div>
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-semibold text-slate-700"
          aria-hidden="true"
        >
          {userInitial}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <span
        className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg shadow-xs"
        aria-hidden="true"
      >
        <Bot className="size-5" />
      </span>

      <div className="min-w-0 flex-1 space-y-2.5">
        {message.tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {message.tags.map((tag) => {
              const Icon = getTagIcon(tag.label);
              return (
                <span
                  key={tag.label}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                    TAG_STYLES[tag.tone] || TAG_STYLES.blue
                  }`}
                >
                  <Icon className="size-3" aria-hidden="true" />
                  {tag.label}
                </span>
              );
            })}
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="space-y-2 text-sm leading-relaxed text-slate-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mt-3 text-base font-semibold text-slate-900 first:mt-0">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mt-3 text-sm font-semibold text-slate-900 first:mt-0">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mt-2.5 text-sm font-semibold text-slate-900 first:mt-0">
                    {children}
                  </h3>
                ),
                p: ({ children }) => <p className="leading-relaxed">{children}</p>,
                ul: ({ children }) => (
                  <ul className="list-disc space-y-1 pl-5">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal space-y-1 pl-5">{children}</ol>
                ),
                li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                strong: ({ children }) => (
                  <strong className="font-semibold text-slate-900">{children}</strong>
                ),
                code: ({ children }) => (
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
                    {children}
                  </pre>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      {children}
                    </table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border-b border-slate-200 px-2 py-1.5 font-semibold text-slate-900">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border-b border-slate-100 px-2 py-1.5 text-slate-700">
                    {children}
                  </td>
                ),
              }}
            >
              {(message.summaryParts || [])
                .map((part) => (part.bold ? `**${part.text}**` : part.text))
                .join("")}
            </ReactMarkdown>
          </div>

          {message.ui?.type === "cards" && message.ui?.items?.length > 0 && (
            <EntityCardGrid items={message.ui.items} />
          )}

          {message.rows?.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[460px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-2.5 pr-3">Item</th>
                    <th className="px-3 pb-2.5">Module</th>
                    <th className="px-3 pb-2.5">Status</th>
                    <th className="pb-2.5 pl-3 text-right">Owner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {message.rows.map((row) => (
                    <tr key={row.item}>
                      <td className="py-3 pr-3 font-medium text-slate-900">
                        {row.item}
                      </td>
                      <td className={`px-3 py-3 font-medium ${row.moduleTone}`}>
                        {row.module}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${row.statusTone}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 pl-3 text-right text-slate-500">
                        {row.owner}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {message.action && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <Zap className="size-3.5 text-blue-600" aria-hidden="true" />
                  {message.action.title}
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                    message.action.confirmed
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {message.action.confirmed ? "Applied" : "Pending"}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-slate-600">
                {message.action.descriptionParts.map((part, index) =>
                  part.bold ? (
                    <strong key={index} className="font-semibold text-slate-900">
                      {part.text}
                    </strong>
                  ) : (
                    <span key={index}>{part.text}</span>
                  ),
                )}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleConfirm(message.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    message.action.confirmed
                      ? "bg-blue-400 text-white hover:bg-blue-500"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {message.action.confirmed ? "Confirmed" : "Confirm"}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleConfirm(message.id)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onCopy(message)}
                aria-label="Copy response"
                className="cursor-pointer rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {isCopied ? (
                  <Check className="size-3.5 text-emerald-600" />
                ) : (
                  <Copy className="size-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onRegenerate(message.id)}
                aria-label="Regenerate response"
                className="cursor-pointer rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <RotateCcw className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id, "up")}
                aria-label="Helpful response"
                className={`cursor-pointer rounded-md p-1.5 transition hover:bg-slate-100 ${
                  feedback === "up"
                    ? "text-blue-600"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <ThumbsUp className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id, "down")}
                aria-label="Unhelpful response"
                className={`cursor-pointer rounded-md p-1.5 transition hover:bg-slate-100 ${
                  feedback === "down"
                    ? "text-rose-600"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <ThumbsDown className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSaveToProject(message.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isSaved
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <BookmarkPlus className="size-3.5" aria-hidden="true" />
              {isSaved ? "Saved to project" : "Save to project"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
