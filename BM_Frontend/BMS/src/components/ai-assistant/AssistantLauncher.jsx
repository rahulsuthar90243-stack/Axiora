import { MessageCircle, X } from "lucide-react";

export default function AssistantLauncher({ isOpen, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-label={isOpen ? "Close AXIORA assistant" : "Ask AXIORA"}
      className="cursor-pointer flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2"
    >
      {isOpen ? (
        <X className="h-4 w-4" aria-hidden="true" />
      ) : (
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
      )}
      {isOpen ? "Close" : "Ask AXIORA"}
      <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
    </button>
  );
}
