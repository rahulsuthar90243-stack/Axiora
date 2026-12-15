import { useMemo, useState } from "react";
import { Folder, Plus, Sparkles, Ticket, UsersRound, Wallet } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import CopilotComposer from "./CopilotComposer.jsx";
import CopilotMessageCard from "./CopilotMessageCard.jsx";
import CopilotSidebar from "./CopilotSidebar.jsx";
import {
  INITIAL_CONVERSATIONS,
  QUICK_PROMPTS,
  buildReplyForPrompt,
} from "./copilotData.js";

const PROMPT_ICONS = {
  projects: { Icon: Folder, color: "text-violet-600" },
  tickets: { Icon: Ticket, color: "text-blue-600" },
  employees: { Icon: UsersRound, color: "text-amber-600" },
  finance: { Icon: Wallet, color: "text-emerald-600" },
};

export default function CopilotPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState(INITIAL_CONVERSATIONS[0].id);
  const [enabledScopes, setEnabledScopes] = useState(
    () => new Set(["projects", "tickets", "employees", "finance"]),
  );
  const [panelMode, setPanelMode] = useState("expanded");
  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [feedbackMap, setFeedbackMap] = useState({});

  const activeConversation = useMemo(
    () =>
      conversations.find((conv) => conv.id === activeId) || conversations[0],
    [conversations, activeId],
  );

  const userName = user?.username || user?.name || "dev";
  const userInitial = userName.charAt(0).toUpperCase();

  function handleToggleScope(scopeId) {
    setEnabledScopes((prev) => {
      const next = new Set(prev);
      if (next.has(scopeId)) {
        if (next.size > 1) next.delete(scopeId);
      } else {
        next.add(scopeId);
      }
      return next;
    });
  }

  function handleNewChat() {
    const newId = `conv-${Date.now()}`;
    const newConv = {
      id: newId,
      title: "New Copilot Session",
      module: "Workspace",
      time: "Just now",
      queueLabel: "All Modules: Ready",
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newId);
    setDraft("");
  }

  function handleSend(customPrompt) {
    const text = (customPrompt ?? draft).trim();
    if (!text) return;

    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      text,
    };
    const replyMsg = buildReplyForPrompt(text);

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              title:
                conv.messages.length === 0
                  ? text.slice(0, 32) + (text.length > 32 ? "..." : "")
                  : conv.title,
              time: "Just now",
              messages: [...conv.messages, userMsg, replyMsg],
            }
          : conv,
      ),
    );

    if (!customPrompt) setDraft("");
  }

  function handleToggleConfirm(messageId) {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.id === messageId && msg.action
                  ? {
                      ...msg,
                      action: {
                        ...msg.action,
                        confirmed: !msg.action.confirmed,
                      },
                    }
                  : msg,
              ),
            }
          : conv,
      ),
    );
  }

  function handleCopy(message) {
    const text = (message.summaryParts || []).map((part) => part.text).join("");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(message.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function handleRegenerate(messageId) {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              messages: conv.messages.map((msg) =>
                msg.id === messageId
                  ? { ...msg, id: `msg-${Date.now()}` }
                  : msg,
              ),
            }
          : conv,
      ),
    );
  }

  function handleFeedback(messageId, value) {
    setFeedbackMap((prev) => ({
      ...prev,
      [messageId]: prev[messageId] === value ? null : value,
    }));
  }

  function handleSaveToProject(messageId) {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(messageId)) next.delete(messageId);
      else next.add(messageId);
      return next;
    });
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:flex-row">
      <CopilotSidebar
        conversations={conversations}
        activeConversationId={activeConversation.id}
        onSelectConversation={setActiveId}
        onNewChat={handleNewChat}
        enabledScopes={enabledScopes}
        onToggleScope={handleToggleScope}
      />

      <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-white">
        {/* Top Copilot Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs"
              aria-hidden="true"
            >
              <Sparkles className="size-4" />
            </span>
            <h1 className="text-sm font-semibold text-slate-900">
              AXIORA Copilot
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
              <Folder className="size-3.5" aria-hidden="true" />
              {activeConversation.queueLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/70 p-0.5">
              <button
                type="button"
                onClick={() => setPanelMode("expanded")}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  panelMode === "expanded"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Expanded
              </button>
              <button
                type="button"
                onClick={() => setPanelMode("side")}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  panelMode === "side"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Side panel
              </button>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              New chat
            </button>
          </div>
        </header>

        {/* Greeting & Prompt Suggestions */}
        <div className="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
          <p className="text-sm text-slate-600">
            Good morning,{" "}
            <strong className="font-semibold text-slate-900">{userName}</strong>{" "}
            — connected to Projects, Tickets, Employees, and Finance.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => {
              const { Icon, color } = PROMPT_ICONS[prompt.scope];
              return (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => handleSend(prompt.label)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <Icon className={`size-3.5 ${color}`} aria-hidden="true" />
                  {prompt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Thread */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {activeConversation.messages.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
              <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Sparkles className="size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Start a new conversation
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Ask about project blockers, overdue tickets, team capacity, or
                monthly expenses using the prompt chips above.
              </p>
            </div>
          ) : (
            activeConversation.messages.map((message) => (
              <CopilotMessageCard
                key={message.id}
                message={message}
                userInitial={userInitial}
                isCopied={copiedId === message.id}
                isSaved={savedIds.has(message.id)}
                feedback={feedbackMap[message.id]}
                onCopy={handleCopy}
                onToggleConfirm={handleToggleConfirm}
                onRegenerate={handleRegenerate}
                onFeedback={handleFeedback}
                onSaveToProject={handleSaveToProject}
              />
            ))
          )}
        </div>

        <CopilotComposer
          value={draft}
          onChange={setDraft}
          onSend={() => handleSend()}
          onQuickInsert={(snippet) => setDraft((prev) => `${prev}${snippet}`)}
        />
      </section>
    </div>
  );
}
