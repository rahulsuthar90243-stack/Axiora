import {
  Folder,
  SquarePen,
  Ticket,
  Trash2,
  UsersRound,
  Wallet,
} from "lucide-react";
import { MODULE_SCOPES } from "./copilotData.js";

const SCOPE_ICONS = {
  projects: Folder,
  tickets: Ticket,
  employees: UsersRound,
  finance: Wallet,
};

export default function CopilotSidebar({
  conversations,
  historyLoading,
  historyError,
  deleteError,
  deletingConversationId,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onNewChat,
  enabledScopes,
  onToggleScope,
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-slate-200 bg-white md:h-full md:min-h-0 md:w-64 md:border-b-0 md:border-r lg:w-72">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Conversation History
          </h2>
          <button
            type="button"
            onClick={onNewChat}
            aria-label="Start new conversation"
            className="cursor-pointer rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <SquarePen className="size-4" />
          </button>
        </div>

        {historyLoading ? (
          <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
            Loading conversation history...
          </p>
        ) : historyError ? (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-4 text-center text-xs text-rose-700"
          >
            {historyError}
          </p>
        ) : (
          <>
            {deleteError && (
              <p
                role="alert"
                className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
              >
                {deleteError}
              </p>
            )}
            {conversations.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">
                Your conversations will appear here.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {conversations.map((conv) => {
                  const isActive = conv.id === activeConversationId;
                  return (
                    <li
                      key={conv.id}
                      className={`group flex items-center rounded-lg border ${
                        isActive
                          ? "border-blue-200 bg-blue-50/70"
                          : "border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conv.id)}
                        className="min-w-0 flex-1 cursor-pointer px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <p
                          className={`truncate text-xs font-semibold ${
                            isActive ? "text-blue-700" : "text-slate-800"
                          }`}
                        >
                          {conv.title}
                        </p>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{conv.module}</span>
                          <span>{conv.time}</span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteConversation(conv)}
                        disabled={deletingConversationId === conv.id}
                        aria-label={`Delete conversation ${conv.title}`}
                        title="Delete conversation"
                        className="mr-1.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-wait disabled:opacity-50"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="border-t border-slate-100 p-4">
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Module Scope
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {MODULE_SCOPES.map((scope) => {
            const Icon = SCOPE_ICONS[scope.id] || Folder;
            const active = enabledScopes.has(scope.id);
            return (
              <button
                key={scope.id}
                type="button"
                onClick={() => onToggleScope(scope.id)}
                aria-pressed={active}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  active ? scope.pillClass : scope.inactiveClass
                }`}
              >
                <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{scope.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
