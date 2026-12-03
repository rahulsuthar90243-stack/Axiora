import { Sparkles } from "lucide-react";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start gap-2.5 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      )}
      <p
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2.5 text-xs leading-5 ${
          isUser
            ? "rounded-br-md bg-violet-600 text-white"
            : "rounded-bl-md bg-slate-100 text-slate-700"
        }`}
      >
        {message.text}
      </p>
    </div>
  );
}
