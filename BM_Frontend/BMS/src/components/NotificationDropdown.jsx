import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCircle2,
  FolderKanban,
  Info,
  MessageSquareText,
  Paperclip,
  ShieldCheck,
  TicketCheck,
  UserRound,
} from "lucide-react";
import {
  getNotifications,
  markNotificationsRead,
} from "../services/adminService.js";
import { useSocket } from "../context/SocketContext.jsx";

const NOTIFICATION_TYPES = {
  project: {
    label: "Project",
    icon: FolderKanban,
    styles: "bg-violet-50 text-violet-700 ring-violet-100",
    iconStyles: "bg-violet-100 text-violet-700",
  },
  ticket: {
    label: "Ticket",
    icon: TicketCheck,
    styles: "bg-blue-50 text-blue-700 ring-blue-100",
    iconStyles: "bg-blue-100 text-blue-700",
  },
  comment: {
    label: "Comment",
    icon: MessageSquareText,
    styles: "bg-cyan-50 text-cyan-700 ring-cyan-100",
    iconStyles: "bg-cyan-100 text-cyan-700",
  },
  approval: {
    label: "Approval",
    icon: ShieldCheck,
    styles: "bg-amber-50 text-amber-700 ring-amber-100",
    iconStyles: "bg-amber-100 text-amber-700",
  },
  user: {
    label: "Team",
    icon: UserRound,
    styles: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    iconStyles: "bg-emerald-100 text-emerald-700",
  },
  file: {
    label: "File",
    icon: Paperclip,
    styles: "bg-orange-50 text-orange-700 ring-orange-100",
    iconStyles: "bg-orange-100 text-orange-700",
  },
  system: {
    label: "Update",
    icon: Info,
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
    iconStyles: "bg-slate-100 text-slate-600",
  },
};

function getNotificationType(type) {
  return NOTIFICATION_TYPES[type] ?? {
    label: "Notification",
    icon: Bell,
    styles: "bg-slate-100 text-slate-600 ring-slate-200",
    iconStyles: "bg-slate-100 text-slate-600",
  };
}

function formatRelativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  const elapsedMinutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (elapsedMinutes < 1) return "Just now";
  if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;

  const elapsedHours = Math.floor(elapsedMinutes / 60);
  if (elapsedHours < 24) return `${elapsedHours}h ago`;

  const elapsedDays = Math.floor(elapsedHours / 24);
  if (elapsedDays < 7) return `${elapsedDays}d ago`;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(date);
}

function NotificationDropdown({
  onNotificationsClick,
  buttonClassName = "relative inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
}) {
  const socket = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const dropdownRef = useRef(null);
  const requestVersion = useRef(0);
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  useEffect(() => {
    let isCurrent = true;
    const version = requestVersion.current;

    getNotifications()
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error("The notifications response was invalid.");
        }
        if (isCurrent && version === requestVersion.current) {
          setNotifications(result);
        }
      })
      .catch((requestError) => {
        if (isCurrent && version === requestVersion.current) {
          setError(requestError.message || "Unable to load notifications.");
        }
      })
      .finally(() => {
        if (isCurrent && version === requestVersion.current) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!socket) return undefined;

    const refreshNotifications = () => {
      setRefreshKey((key) => key + 1);
    };

    socket.on("notification_received", refreshNotifications);
    return () => {
      socket.off("notification_received", refreshNotifications);
    };
  }, [socket]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setIsOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className={buttonClassName}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount})`
            : "Notifications"
        }
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={async () => {
          if (isOpen) {
            setIsOpen(false);
            return;
          }

          setIsOpen(true);
          onNotificationsClick?.();
          setIsLoading(true);
          setError("");
          const version = ++requestVersion.current;

          try {
            const result = await getNotifications();
            if (!Array.isArray(result)) {
              throw new Error("The notifications response was invalid.");
            }

            if (version !== requestVersion.current) return;
            setNotifications(result);
            const unreadIds = result
              .filter((notification) => !notification.isRead)
              .map((notification) => notification._id);

            if (unreadIds.length > 0) {
              await markNotificationsRead(unreadIds);
              if (version === requestVersion.current) {
                setNotifications((current) =>
                  current.map((notification) =>
                    unreadIds.includes(notification._id)
                      ? { ...notification, isRead: true }
                      : notification
                  )
                );
              }
            }
          } catch (requestError) {
            if (version === requestVersion.current) {
              setError(
                requestError.message || "Unable to update notifications."
              );
            }
          } finally {
            if (version === requestVersion.current) setIsLoading(false);
          }
        }}
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-18px_rgba(15,23,42,0.35)] ring-1 ring-black/[0.03]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-slate-900">
                Notifications
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Updates from your workspace
              </p>
            </div>
            <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
              {unreadCount} unread
            </span>
          </div>

          <div className="max-h-[min(27rem,65vh)] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-3 px-4 py-5" aria-label="Loading notifications">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="flex animate-pulse gap-3">
                    <span className="mt-1 size-9 shrink-0 rounded-xl bg-slate-100" />
                    <span className="flex-1 space-y-2 py-1">
                      <span className="block h-3 w-2/3 rounded bg-slate-100" />
                      <span className="block h-3 w-full rounded bg-slate-100" />
                      <span className="block h-2.5 w-1/4 rounded bg-slate-100" />
                    </span>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="px-4 py-6 text-center">
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
                <button
                  type="button"
                  className="mt-3 rounded-lg px-3 py-1.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  onClick={() => {
                    setIsLoading(true);
                    setError("");
                    setRefreshKey((key) => key + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-9 text-center">
                <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  You&apos;re all caught up
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  New workspace updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <article
                  key={notification._id}
                  className={`relative flex gap-3 border-b border-slate-100/80 px-4 py-3.5 last:border-b-0 ${
                    !notification.isRead
                      ? "bg-violet-50/45"
                      : "bg-white"
                  }`}
                >
                  {(() => {
                    const type = getNotificationType(notification.type);
                    const TypeIcon = type.icon;
                    const createdAt = new Date(notification.createdAt);
                    const validDate = !Number.isNaN(createdAt.getTime());

                    return (
                      <>
                        <span
                          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${type.iconStyles}`}
                        >
                          <TypeIcon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="min-w-0 text-[13px] font-semibold leading-5 text-slate-900">
                              {notification.title}
                            </h3>
                            {!notification.isRead && (
                              <span
                                className="mt-1.5 size-2 shrink-0 rounded-full bg-violet-500"
                                aria-label="Unread"
                                title="Unread"
                              />
                            )}
                          </div>
                          <p className="mt-0.5 break-words text-xs leading-[1.4rem] text-slate-600">
                            {notification.message}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${type.styles}`}
                            >
                              {type.label}
                            </span>
                            {notification.sender?.username && (
                              <span className="text-[11px] text-slate-500">
                                From {notification.sender.username}
                              </span>
                            )}
                            <time
                              className="ml-auto text-[11px] font-medium text-slate-400"
                              dateTime={validDate ? createdAt.toISOString() : undefined}
                              title={validDate ? createdAt.toLocaleString() : undefined}
                            >
                              {formatRelativeTime(notification.createdAt)}
                            </time>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </article>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
            <span className="text-[11px] text-slate-500">
              Showing latest {notifications.length || 10}
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              Workspace activity
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationDropdown;
