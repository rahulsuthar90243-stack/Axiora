import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, Phone, Video, MoreHorizontal, CheckCircle2, Paperclip, Smile, Send,
} from "lucide-react";

export default function ChatPanel({
  contact,
  messages,
  onSend,
  currentUserName,
  loading,
  error,
  socketConnected,
  onBack,
  className = "flex",
}) {
  const [draft, setDraft] = useState("");
  const messageListRef = useRef(null);

  useEffect(() => {
    const messageList = messageListRef.current;
    if (messageList) {
      messageList.scrollTo({ top: messageList.scrollHeight, behavior: "smooth" });
    }
  }, [messages]);

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    if (onSend(text)) setDraft("");
  };

  if (!contact) {
    return (
      <section className={`min-h-0 min-w-0 flex-col items-center justify-center bg-[#f9f9fd] p-6 text-center ${className}`}>
        <p className="text-sm font-semibold text-slate-700">
          {loading ? "Loading conversations..." : "Select a person to start a conversation"}
        </p>
        {error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}
      </section>
    );
  }

  const presenceLabel = contact.presenceAvailable
    ? contact.online
      ? "Online"
      : "Offline"
    : "Status unavailable";
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section className={`min-h-0 min-w-0 flex-col ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-3.5 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 min-[760px]:hidden"
            aria-label="Back to conversations"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="relative shrink-0">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-900">
              {contact.initials}
            </span>
            {contact.online && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-600" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="max-w-full break-words text-[15px] font-semibold leading-tight">
                {contact.name}
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                contact.online ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
              }`}>
                {presenceLabel}
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500">
              {contact.role}{contact.email ? ` · ${contact.email}` : ""}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          {[Phone, Video, MoreHorizontal].map((Icon, index) => (
            <button
              key={index}
              type="button"
              disabled
              aria-label={["Call", "Video call", "More options"][index]}
              title="This action is not available in the messaging API."
              className={`cursor-not-allowed place-items-center rounded-lg border border-slate-200 text-slate-400 ${
                index < 2
                  ? "hidden h-8 w-8 min-[1050px]:grid sm:h-9 sm:w-10"
                  : "grid h-8 w-8 sm:h-9 sm:w-10"
              }`}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messageListRef}
        className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-[#f9f9fd] px-5 py-5"
      >
        <div className="text-center">
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] text-slate-600">
            Today, {today}
          </span>
        </div>

        {loading && messages.length === 0 && (
          <p className="py-6 text-center text-xs text-slate-500">Loading chat history...</p>
        )}
        {!loading && messages.length === 0 && !error && (
          <p className="py-6 text-center text-xs text-slate-500">No messages yet. Send the first message.</p>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        {messages.map((m) =>
          m.from === "self" ? (
            <div key={m.id} className="flex flex-col items-end">
              <p className="mb-1 text-[11px] text-slate-500">
                {m.time} <span className="ml-1 font-semibold text-slate-800">{currentUserName}</span>
              </p>
              <div className="max-w-[310px] rounded-xl bg-[#1f5eff] px-4 py-3 text-[13px] leading-relaxed text-white">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex items-start gap-2.5">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-[11px] font-semibold text-emerald-900">
                {contact.initials}
              </span>
              <div className="max-w-[310px]">
                <p className="mb-1 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-800">{contact.name}</span> {m.time}
                </p>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-[13px] leading-relaxed text-slate-700">
                  {m.text}
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 bg-white p-3.5">
        <div className="rounded-xl border border-slate-200 p-3 focus-within:border-[#1f5eff]">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={`Message ${contact.name}...`}
            aria-label={`Message ${contact.name}`}
            className="w-full resize-none bg-transparent text-[13px] outline-none placeholder:text-slate-500"
          />
          <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2.5">
            <div className="flex items-center gap-3 text-slate-600">
              <button
                type="button"
                aria-label="Attach file"
                title="Attachments are not supported by the messaging API."
                disabled
                className="cursor-not-allowed text-slate-400"
              >
                <Paperclip size={16} />
              </button>
              <button
                type="button"
                aria-label="Attach task"
                title="Task attachments are not supported by the messaging API."
                disabled
                className="cursor-not-allowed text-slate-400"
              >
                <CheckCircle2 size={16} />
              </button>
              <button
                type="button"
                aria-label="Add smile"
                onClick={() => setDraft((current) => `${current}🙂`)}
              >
                <Smile size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={submit}
              disabled={!socketConnected || !draft.trim()}
              className="cursor-pointer flex items-center gap-2 rounded-lg bg-[#1f5eff] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#1a4fe0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send message <Send size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}