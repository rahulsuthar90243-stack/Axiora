import { useEffect, useRef, useState } from "react";
import AssistantWelcome from "./AssistantWelcome.jsx";
import ChatInput from "./ChatInput.jsx";
import ChatMessage from "./ChatMessage.jsx";
import QuickActions from "./QuickActions.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const MOCK_REPLIES = {
  Projects:
    "Here’s a quick project overview: you can review active projects, upcoming deadlines, and recent updates from the Projects page.",
  Tickets:
    "I can help you find support requests. Open Tickets to review open items, priorities, and their current assignees.",
  Employees:
    "You can manage employee records, browse your team, and review account details from the Employees page.",
  Finance:
    "For a finance snapshot, visit Finance to review revenue, expenses, invoices, and recent payments.",
};

export default function AssistantBody() {
  const [messages, setMessages] = useState([]);
  const [pendingReply, setPendingReply] = useState(false);
  const messageListRef = useRef(null);

  useEffect(() => {
    if (messages.length || pendingReply) {
      messageListRef.current?.scrollTo({
        top: messageListRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, pendingReply]);

  useEffect(() => {
    if (!pendingReply) return undefined;

    const timer = window.setTimeout(() => {
      setMessages((currentMessages) => {
        const latestUserMessage = [...currentMessages]
          .reverse()
          .find((message) => message.role === "user");
        const topic = Object.keys(MOCK_REPLIES).find((key) =>
          latestUserMessage?.text.toLowerCase().includes(key.toLowerCase()),
        );
        const reply = topic
          ? MOCK_REPLIES[topic]
          : "I’m a frontend demo, so I can’t access live workspace data yet. Try one of the quick actions to preview the experience.";

        return [
          ...currentMessages,
          { id: crypto.randomUUID(), role: "assistant", text: reply },
        ];
      });
      setPendingReply(false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [pendingReply]);

  const sendMessage = (text) => {
    const trimmedText = text.trim();
    if (!trimmedText || pendingReply) return;

    setMessages((currentMessages) => [
      ...currentMessages,
      { id: crypto.randomUUID(), role: "user", text: trimmedText },
    ]);
    setPendingReply(true);
  };

  const showWelcome = messages.length === 0;

  return (
    <>
      <div
        ref={messageListRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5"
        aria-live="polite"
      >
        {showWelcome ? (
          <>
            <AssistantWelcome />
            <QuickActions onSelect={sendMessage} />
          </>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {pendingReply && <TypingIndicator />}
          </div>
        )}
      </div>
      <ChatInput onSend={sendMessage} disabled={pendingReply} />
    </>
  );
}
