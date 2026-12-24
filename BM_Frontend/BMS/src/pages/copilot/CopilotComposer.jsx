import { ArrowUp, AtSign, PlusCircle, Terminal } from "lucide-react";

export default function CopilotComposer({
  value,
  onChange,
  onSend,
  onQuickInsert,
}) {
  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  }

  return (
    <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
        <textarea
          rows={2}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AXIORA Copilot anything..."
          aria-label="Ask AXIORA Copilot"
          className="w-full resize-none border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onQuickInsert("Attachment: ")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <PlusCircle className="size-3.5 text-slate-500" aria-hidden="true" />
              Attach
            </button>
            <button
              type="button"
              onClick={() => onQuickInsert("@")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <AtSign className="size-3.5 text-slate-500" aria-hidden="true" />
              Mention
            </button>
            <button
              type="button"
              onClick={() => onQuickInsert("/")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <Terminal className="size-3.5 text-slate-500" aria-hidden="true" />
              Commands
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-slate-400 sm:inline">
              Shift + Enter for new line
            </span>
            <button
              type="button"
              onClick={onSend}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              Send
              <ArrowUp className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-center text-[11px] text-slate-400">
        AI-generated insights may contain errors. Always verify important business information.
      </p>
    </div>
  );
}
