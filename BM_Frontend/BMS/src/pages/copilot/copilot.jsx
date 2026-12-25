import { useEffect, useMemo, useState } from "react";
import {
  Folder,
  Plus,
  // Sparkles,
  Bot,
  Ticket,
  UsersRound,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import CopilotComposer from "./CopilotComposer.jsx";
import CopilotMessageCard from "./CopilotMessageCard.jsx";
import CopilotSidebar from "./CopilotSidebar.jsx";
import { QUICK_PROMPTS } from "./copilotData.js";
import { API_BASE_URL } from "../../config/api.js";
import {
  deleteChatHistory,
  getAIChatHistory,
} from "../../services/ai_server.js";

const PROMPT_ICONS = {
  projects: { Icon: Folder, color: "text-violet-600" },
  tickets: { Icon: Ticket, color: "text-blue-600" },
  employees: { Icon: UsersRound, color: "text-amber-600" },
  finance: { Icon: Wallet, color: "text-emerald-600" },
};

export default function CopilotPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingConversationId, setDeletingConversationId] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [enabledScopes, setEnabledScopes] = useState(
    () => new Set(["projects", "tickets", "employees", "finance"]),
  );
  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [feedbackMap, setFeedbackMap] = useState({});

  const activeConversation = useMemo(
    () =>
      conversations.find((conv) => conv.id === activeId) ||
      conversations[0] ||
      null,
    [conversations, activeId],
  );

  const userName = user?.username || user?.name || "dev";
  const userInitial = userName.charAt(0).toUpperCase();

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        const chats = await getAIChatHistory();
        if (cancelled) return;

        setConversations(
          (Array.isArray(chats) ? chats : []).map((chat) => ({
            id: chat._id,
            chatId: chat._id,
            title: chat.title || "Copilot conversation",
            module: chat.module || "Workspace",
            time: chat.updatedAt
              ? new Date(chat.updatedAt).toLocaleDateString()
              : "",
            queueLabel: "All Modules: Ready",
            messages: (chat.messages || []).map((message, index) => ({
              id: message._id || `${chat._id}-${index}`,
              role: message.role,
              text: message.text,
              summaryParts:
                message.role === "assistant"
                  ? [{ text: message.text, bold: false }]
                  : undefined,
              ui: message.ui || null,
            })),
          })),
        );
      } catch (error) {
        if (!cancelled) {
          setHistoryError(error.message || "Unable to load conversation history.");
        }
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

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

  async function handleDeleteConversation(conversation) {
    setDeleteError("");
    setDeletingConversationId(conversation.id);

    try {
      if (conversation.chatId) {
        await deleteChatHistory(conversation.chatId);
      }

      setConversations((prev) =>
        prev.filter((item) => item.id !== conversation.id),
      );
      if (activeId === conversation.id) {
        const nextConversation = conversations.find(
          (item) => item.id !== conversation.id,
        );
        setActiveId(nextConversation?.id ?? null);
      }
    } catch (error) {
      setDeleteError(error.message || "Unable to delete conversation.");
    } finally {
      setDeletingConversationId(null);
    }
  }

  async function handleSend(customPrompt) {
    const text = (customPrompt ?? draft).trim();
    if (!text) return;

    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      text,
    };

    const botMsgId = `msg-a-${Date.now()}`;
    const loadingMsg = {
      id: botMsgId,
      role: "assistant",
      summaryParts: [{ text: "Thinking...", bold: false }],
    };

    const targetConvId = activeConversation?.id ?? `conv-${Date.now()}`;
    const targetChatId = activeConversation?.chatId;

    if (!activeConversation) {
      const newConv = {
        id: targetConvId,
        title: text.slice(0, 32) + (text.length > 32 ? "..." : ""),
        module: "Workspace",
        time: "Just now",
        queueLabel: "All Modules: Ready",
        messages: [userMsg, loadingMsg],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(targetConvId);
    } else {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConvId
            ? {
                ...conv,
                title:
                  conv.messages.length === 0
                    ? text.slice(0, 32) + (text.length > 32 ? "..." : "")
                    : conv.title,
                time: "Just now",
                messages: [...conv.messages, userMsg, loadingMsg],
              }
            : conv,
        ),
      );
    }

    if (!customPrompt) setDraft("");

    try {
      const res = await fetch(`${API_BASE_URL}/ai-chat`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          ...(targetChatId ? { conversationId: targetChatId } : {}),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.message || "AI response failed");
      }

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConvId
            ? {
                ...conv,
                chatId: data.chatId || conv.chatId,
                messages: conv.messages.map((msg) =>
                  msg.id === botMsgId
                    ? {
                        ...msg,
                        summaryParts: [
                          { text: data.reply || "No reply", bold: false },
                        ],
                        ui: data.ui || null,
                      }
                    : msg,
                ),
              }
            : conv,
        ),
      );
    } catch (error) {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetConvId
            ? {
                ...conv,
                messages: conv.messages.map((msg) =>
                  msg.id === botMsgId
                    ? {
                        ...msg,
                        summaryParts: [
                          {
                            text: error.message || "Something went wrong.",
                            bold: false,
                          },
                        ],
                      }
                    : msg,
                ),
              }
            : conv,
        ),
      );
    }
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
    <div className="-m-4 flex h-[calc(100%+2rem)] min-h-0 w-[calc(100%+2rem)] flex-col overflow-hidden bg-white sm:-m-6 sm:h-[calc(100%+3rem)] sm:w-[calc(100%+3rem)] md:flex-row">
      <CopilotSidebar
        conversations={conversations}
        historyLoading={historyLoading}
        historyError={historyError}
        deleteError={deleteError}
        deletingConversationId={deletingConversationId}
        activeConversationId={activeConversation?.id ?? null}
        onSelectConversation={setActiveId}
        onDeleteConversation={handleDeleteConversation}
        onNewChat={handleNewChat}
        enabledScopes={enabledScopes}
        onToggleScope={handleToggleScope}
      />

      <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-white">
        {/* Top Copilot Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
        className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg shadow-xs"
        aria-hidden="true"
      >
        <Bot className="size-5" />
      </span>
            <h1 className="text-sm font-semibold text-slate-900">
              AXIORA Copilot
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">
              <Folder className="size-3.5" aria-hidden="true" />
              {activeConversation?.queueLabel || "All Modules: Ready"}
            </span>
          </div>

          <div className="flex items-center gap-2">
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
            — I'm your AXIORA Business Assistant.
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
          {!activeConversation || activeConversation.messages.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
              <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Bot className="size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Your Business, One Conversation Away.
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Ask AXIORA Copilot to retrieve business information, analyze
                workspace data, and provide actionable insights across your
                connected modules.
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
