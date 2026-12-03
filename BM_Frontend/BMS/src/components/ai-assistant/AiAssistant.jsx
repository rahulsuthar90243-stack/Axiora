import { useState } from "react";
import AssistantBody from "./AssistantBody.jsx";
import AssistantHeader from "./AssistantHeader.jsx";
import AssistantLauncher from "./AssistantLauncher.jsx";

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="AXIORA AI assistant"
          className={`flex w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/15 transition-[height,width] ${
            isExpanded
              ? "h-[min(44rem,calc(100dvh-7rem))] sm:w-[min(42rem,calc(100vw-3rem))]"
              : "h-[min(40rem,calc(100dvh-7rem))]"
          }`}
        >
          <AssistantHeader
            isExpanded={isExpanded}
            onToggleExpanded={() => setIsExpanded((expanded) => !expanded)}
            onClose={() => setIsOpen(false)}
          />
          <AssistantBody />
        </section>
      )}
      <AssistantLauncher
        isOpen={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      />
    </div>
  );
}
