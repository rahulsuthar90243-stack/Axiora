import { useState } from "react";
import { Send } from "lucide-react";

export default function ChatInput({ onSend, disabled = false }) {
  const [value, setValue] = useState("");

  const submit = () => {
    const message = value.trim();
    if (!message || disabled) return;
    onSend(message);
    setValue("");
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="shrink-0 border-t border-slate-100 bg-white px-3 pb-3 pt-2.5 sm:px-4"
    >
      <div className="rounded-xl border border-slate-200 bg-white p-2 focus-within:border-violet-300 focus-within:ring-2 focus-within:ring-violet-100">
        <label htmlFor="axiora-chat-input" className="sr-only">
          Ask AXIORA anything
        </label>
        <textarea
          id="axiora-chat-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit();
            }
          }}
          placeholder="Ask AXIORA anything..."
          rows={2}
          disabled={disabled}
          className="max-h-24 min-h-11 w-full resize-none bg-transparent px-1 py-1 text-xs leading-5 text-slate-700 outline-none placeholder:text-slate-400 disabled:opacity-60"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] text-slate-400">
            Shift + Enter for a new line
          </span>
          <button
            type="submit"
            disabled={!value.trim() || disabled}
            aria-label="Send message"
            className="cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-center text-[9px] text-slate-400">
        <span className="text-violet-500">✦</span> AI-powered. Human-led.
        <span className="mx-1">·</span> Mock data preview
      </p>
    </form>
  );
}
