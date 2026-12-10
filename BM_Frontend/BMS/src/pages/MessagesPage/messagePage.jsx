import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  getMessageHistory,
  getMessageInbox,
  markMessageConversationRead,
} from "../../services/message";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import ConversationList from "./ConversationList";
import ChatPanel from "./ChatPanel";
import DetailsPanel from "./DetailsPanel";

function getId(value) {
  if (!value) return "";
  return String(value._id ?? value.id ?? value);
}

function formatTime(date) {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function makeContact(person, index) {
  const id = getId(person);
  const name = person.username ?? person.name ?? "Unknown user";
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const tones = ["green", "pink", "lavender", "blue"];

  return {
    id,
    type: "dm",
    name,
    initials: initials || "?",
    email: person.email ?? "",
    role: person.role
      ? `${person.role[0].toUpperCase()}${person.role.slice(1)}`
      : "Member",
    online: person.isOnline === true,
    presenceAvailable: typeof person.isOnline === "boolean",
    unread: 0,
    time: "",
    preview: "Start a conversation",
    tone: tones[index % tones.length],
  };
}

function normalizeMessage(message, currentUserId) {
  const senderId = getId(message.sender);
  const createdAt = message.createdAt ?? message.updatedAt;

  return {
    id: getId(message),
    senderId,
    receiverId: getId(message.receiver),
    from: senderId === currentUserId ? "self" : "other",
    text: message.text ?? "",
    createdAt,
    time: formatTime(createdAt),
  };
}

function mergeMessages(existing, incoming) {
  const messagesById = new Map();
  [...existing, ...incoming].forEach((message, index) => {
    messagesById.set(message.id || `pending-${index}`, message);
  });

  return [...messagesById.values()].sort(
    (first, second) =>
      new Date(first.createdAt ?? 0).getTime() -
      new Date(second.createdAt ?? 0).getTime(),
  );
}

function sortByLatestMessage(contacts) {
  return [...contacts].sort((first, second) => {
    const firstTime = first.lastMessageAt ? new Date(first.lastMessageAt).getTime() : 0;
    const secondTime = second.lastMessageAt ? new Date(second.lastMessageAt).getTime() : 0;
    return secondTime - firstTime || first.name.localeCompare(second.name);
  });
}

function dispatchUnreadCountEvent(name, senderId) {
  window.dispatchEvent(
    new CustomEvent(name, { detail: { senderId } }),
  );
}

export default function MessagesPage() {
  const { user } = useAuth();
  const socket = useSocket();
  const currentUserId = getId(user?.id);
  const [contacts, setContacts] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messagesByContact, setMessagesByContact] = useState({});
  const [historyStatusByContact, setHistoryStatusByContact] = useState({});
  const [unreadByContact, setUnreadByContact] = useState({});
  const [contactsLoading, setContactsLoading] = useState(true);
  const [contactsError, setContactsError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false);
  const subscribeToSocket = useCallback(
    (notify) => {
      if (!socket) return () => {};
      socket.on("connect", notify);
      socket.on("disconnect", notify);
      return () => {
        socket.off("connect", notify);
        socket.off("disconnect", notify);
      };
    },
    [socket],
  );
  const getSocketSnapshot = useCallback(
    () => Boolean(socket?.connected),
    [socket],
  );
  const socketConnected = useSyncExternalStore(
    subscribeToSocket,
    getSocketSnapshot,
    getSocketSnapshot,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadContacts() {
      setContactsLoading(true);
      setContactsError("");

      try {
        const inbox = await getMessageInbox(user?.role, currentUserId);
        const nextContacts = inbox.map(({ person, latestMessage, unreadCount }, index) => ({
          ...makeContact(person, index),
          preview: latestMessage?.text || "Start a conversation",
          time: formatTime(latestMessage?.createdAt),
          lastMessageAt: latestMessage?.createdAt ?? null,
          unread: unreadCount,
        }));

        if (cancelled) return;
        setContacts(nextContacts);
        setActiveId((currentId) =>
          nextContacts.some((contact) => contact.id === currentId)
            ? currentId
            : nextContacts[0]?.id ?? null,
        );
        setUnreadByContact(
          Object.fromEntries(
            nextContacts
              .filter((contact) => contact.unread > 0)
              .map((contact) => [contact.id, contact.unread]),
          ),
        );
      } catch (error) {
        if (!cancelled) {
          setContacts([]);
          setActiveId(null);
          setContactsError(error.message || "Unable to load contacts.");
        }
      } finally {
        if (!cancelled) setContactsLoading(false);
      }
    }

    loadContacts();
    return () => {
      cancelled = true;
    };
  }, [currentUserId, user?.role]);

  const activeContact = useMemo(
    () => contacts.find((contact) => contact.id === activeId) ?? null,
    [contacts, activeId],
  );
  const activeMessages = activeContact ? messagesByContact[activeContact.id] ?? [] : [];
  const contactsWithUnread = useMemo(
    () =>
      contacts.map((contact) => ({
        ...contact,
        unread: unreadByContact[contact.id] ?? 0,
      })),
    [contacts, unreadByContact],
  );

  useEffect(() => {
    const conversationId = activeContact?.id;
    if (!conversationId) return undefined;

    const controller = new AbortController();

    async function loadHistory() {
      setHistoryStatusByContact((previous) => ({
        ...previous,
        [conversationId]: "loading",
      }));
      try {
        const data = await getMessageHistory(conversationId, { signal: controller.signal });
        await markMessageConversationRead(conversationId, { signal: controller.signal });
        dispatchUnreadCountEvent("messages:conversation-read", conversationId);
        const history = data.map((message) => normalizeMessage(message, currentUserId));
        setMessagesByContact((previous) => ({
          ...previous,
          [conversationId]: mergeMessages(previous[conversationId] ?? [], history),
        }));
        setHistoryStatusByContact((previous) => ({
          ...previous,
          [conversationId]: "loaded",
        }));
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessageError(error.message || "Unable to load chat history.");
          setHistoryStatusByContact((previous) => ({
            ...previous,
            [conversationId]: "error",
          }));
        }
      }
    }

    loadHistory();
    return () => controller.abort();
  }, [activeContact?.id, currentUserId]);

  useEffect(() => {
    if (!socket) return undefined;
    const onConnectError = (error) => {
      setMessageError(error.message || "Unable to connect to messaging.");
    };
    const onReceiveMessage = (payload) => {
      const senderId = getId(payload.sender);
      const receiverId = getId(payload.receiver);
      const conversationId = senderId === currentUserId ? receiverId : senderId;
      if (!conversationId || !getId(payload)) return;

      const receivedMessage = normalizeMessage(payload, currentUserId);
      setMessagesByContact((previous) => ({
        ...previous,
        [conversationId]: mergeMessages(
          previous[conversationId] ?? [],
          [receivedMessage],
        ),
      }));
      setContacts((previous) =>
        sortByLatestMessage(
          previous.map((contact) =>
            contact.id === conversationId
              ? {
                  ...contact,
                  preview: receivedMessage.text,
                  time: receivedMessage.time,
                  lastMessageAt: receivedMessage.createdAt,
                }
              : contact,
          ),
        ),
      );

      if (senderId !== currentUserId && conversationId !== activeId) {
        setUnreadByContact((previous) => ({
          ...previous,
          [conversationId]: (previous[conversationId] ?? 0) + 1,
        }));
        dispatchUnreadCountEvent("messages:unread-increment", conversationId);
      } else if (senderId !== currentUserId) {
        markMessageConversationRead(senderId)
          .then(() =>
            dispatchUnreadCountEvent("messages:conversation-read", conversationId),
          )
          .catch((error) => {
            setMessageError(error.message || "Unable to mark messages as read.");
          });
      }
      setMessageError("");
    };
    const onMessageError = (payload) => {
      setMessageError(payload?.message || "Unable to send message.");
    };

    socket.on("connect_error", onConnectError);
    socket.on("receive_dm", onReceiveMessage);
    socket.on("dm_error", onMessageError);

    return () => {
      socket.off("connect_error", onConnectError);
      socket.off("receive_dm", onReceiveMessage);
      socket.off("dm_error", onMessageError);
    };
  }, [socket, currentUserId, activeId]);

  const handleSelectContact = useCallback((contactId) => {
    setActiveId(contactId);
    setShowMobileChat(true);
    setMessageError("");
    dispatchUnreadCountEvent("messages:conversation-read", contactId);
    setUnreadByContact((previous) => {
      if (!previous[contactId]) return previous;
      const next = { ...previous };
      delete next[contactId];
      return next;
    });
  }, []);

  const handleSend = useCallback(
    (text) => {
      if (!activeContact) {
        setMessageError("Select a person before sending a message.");
        return false;
      }
      if (!socket?.connected) {
        setMessageError("Messaging is disconnected. Reconnect before sending.");
        return false;
      }

      setMessageError("");
      socket.emit("send_dm", { receiverId: activeContact.id, text });
      return true;
    },
    [activeContact, socket],
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-[#f6f5fb] p-4 font-['Plus_Jakarta_Sans',system-ui,sans-serif] text-slate-900">
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white min-[760px]:grid-cols-[minmax(155px,263px)_minmax(210px,1fr)_minmax(155px,237px)]">
        <ConversationList
          conversations={contactsWithUnread}
          activeId={activeId}
          onSelect={handleSelectContact}
          className={showMobileChat ? "hidden min-[760px]:flex" : "flex"}
          loading={contactsLoading}
          emptyMessage={contactsError}
        />
        <ChatPanel
          contact={activeContact}
          messages={activeMessages}
          onSend={handleSend}
          currentUserName={user?.username || "You"}
          loading={
            Boolean(activeContact) &&
            (historyStatusByContact[activeContact.id] === undefined ||
              historyStatusByContact[activeContact.id] === "loading")
          }
          error={messageError}
          socketConnected={socketConnected}
          onBack={() => setShowMobileChat(false)}
          className={showMobileChat ? "flex" : "hidden min-[760px]:flex"}
        />
        <DetailsPanel
          contact={activeContact}
          tasks={[]}
          files={[]}
          className="hidden min-[760px]:flex"
        />
      </div>
    </div>
  );
}
