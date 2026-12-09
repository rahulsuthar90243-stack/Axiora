import { FileText, Code2, ClipboardPlus, CalendarCheck } from "lucide-react";

export default function DetailsPanel({ contact, tasks = [], files = [], className = "flex" }) {
  return (
    <aside className={`min-h-0 flex-col overflow-y-auto border-l border-slate-200 p-4 ${className}`}>
      {/* Profile */}
      {contact ? (
        <div className="flex flex-col items-center border-b border-slate-200 pb-4 pt-2 text-center">
          <span className="grid h-[46px] w-[46px] place-items-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-900">
            {contact.initials}
          </span>
          <p className="mt-2.5 text-sm font-semibold">{contact.name}</p>
          <p className="text-[11px] text-slate-500">{contact.email}</p>
          <span className="mt-2 rounded-full bg-indigo-50 px-3 py-0.5 text-[11px] font-medium text-slate-700">
            {contact.role}
          </span>
        </div>
      ) : (
        <div className="border-b border-slate-200 pb-4 pt-2 text-center text-xs text-slate-500">
          Select a person to see their details.
        </div>
      )}

      {/* Open tasks */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-800">Open tasks</span>
          <span className="text-slate-500">{tasks.length} open</span>
        </div>
        {tasks.length === 0 && (
          <p className="text-[11px] text-slate-500">Task details are not available in the messaging API.</p>
        )}
        {tasks.map((t) => (
          <div key={t.id} className="rounded-lg border border-indigo-100 bg-[#f1f0fb] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-[#1f5eff]">{t.id}</span>
              <span className="text-[10px] font-semibold text-slate-600">{t.status}</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-700">{t.title}</p>
          </div>
        ))}
      </div>

      {/* Shared files */}
      <div className="mt-5 border-t border-slate-200 pt-4">
        <p className="mb-2 text-[11px] font-semibold text-slate-800">Shared files</p>
        {files.length === 0 && (
          <p className="text-[11px] text-slate-500">File sharing is not available in the messaging API.</p>
        )}
        <div className="space-y-2">
          {files.map((f) => (
            <button
              key={f.name}
              className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 p-2.5 text-left hover:bg-slate-50"
            >
              {f.kind === "code" ? (
                <Code2 size={15} className="shrink-0 text-slate-500" />
              ) : (
                <FileText size={15} className="shrink-0 text-slate-500" />
              )}
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-slate-900">{f.name}</p>
                <p className="text-[10px] text-slate-500">{f.meta}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-auto space-y-2">
        <button
          type="button"
          disabled
          title="Task actions are not available in the messaging API."
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-300 py-2 text-[11px] font-semibold text-slate-500"
        >
          <ClipboardPlus size={13} /> Assign task
        </button>
        <button
          type="button"
          disabled
          title="Scheduling is not available in the messaging API."
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-slate-300 py-2 text-[11px] font-semibold text-slate-500"
        >
          <CalendarCheck size={13} /> Schedule 1:1
        </button>
      </div>
    </aside>
  );
}