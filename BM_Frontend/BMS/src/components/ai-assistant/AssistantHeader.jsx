import { Maximize2, Minimize2, Sparkles, X } from "lucide-react";

export default function AssistantHeader({
  isExpanded,
  onToggleExpanded,
  onClose,
}) {
  return (
    <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-slate-900">AXIORA AI</h2>
            <span className="rounded border border-violet-200 bg-violet-50 px-1 py-0.5 text-[9px] font-medium leading-none text-violet-600">
              BETA
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Online <span className="text-slate-300">·</span> Your workspace copilot
          </p>
        </div>
      </div>
      <div className="ml-2 flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-label={isExpanded ? "Restore assistant size" : "Expand assistant"}
          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          {isExpanded ? (
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="cursor-pointer rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
