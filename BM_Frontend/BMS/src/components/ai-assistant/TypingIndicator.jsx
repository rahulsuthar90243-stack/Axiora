import { Sparkles } from "lucide-react";

export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-2.5" role="status" aria-label="Assistant is typing">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      <span className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-slate-100 px-3 py-3">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.2s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.1s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
      </span>
    </div>
  );
}
