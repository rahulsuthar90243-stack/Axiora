import { NavLink, useLocation, useNavigate} from "react-router-dom";
import { ChevronDown, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import axioraLogo from "../assets/AXIORA.png";
import { getNavigationByRole } from "../config/navigationConfig";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { getUnreadMessageCounts } from "../services/message";

function Sidebar({ ticketsCount = 0, className = "" }) {
  // NOTE: if your AuthContext exposes a logout function under a different
  // name (e.g. signOut), change it here.
  const { user, logout } = useAuth();
  const socket = useSocket();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [expandedGroups, setExpandedGroups] = useState({});
  const [mobileExpandedGroup, setMobileExpandedGroup] = useState(null);
  const [unreadMessageCounts, setUnreadMessageCounts] = useState({});
  const unreadCountRequest = useRef(0);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  useEffect(() => {
    let active = true;
    const requestVersion = ++unreadCountRequest.current;

    if (user?.id) {
      getUnreadMessageCounts()
        .then((counts) => {
          if (active && requestVersion === unreadCountRequest.current) {
            setUnreadMessageCounts(counts);
          }
        })
        .catch((error) => {
          if (active) {
            console.error("Unable to load unread message counts:", error);
          }
        });
    } else {
      setUnreadMessageCounts({});
    }

    const incrementUnread = (senderId) => {
      if (!senderId) return;
      unreadCountRequest.current += 1;
      setUnreadMessageCounts((current) => ({
        ...current,
        [senderId]: (current[senderId] ?? 0) + 1,
      }));
    };
    const clearUnread = (event) => {
      const senderId = event.detail?.senderId;
      if (!senderId) return;
      unreadCountRequest.current += 1;
      setUnreadMessageCounts((current) => {
        if (!current[senderId]) return current;
        const next = { ...current };
        delete next[senderId];
        return next;
      });
    };
    const incrementUnreadFromEvent = (event) => {
      incrementUnread(event.detail?.senderId);
    };
    const handleIncomingMessage = (payload) => {
      const receiverId = String(payload.receiver?._id ?? payload.receiver ?? "");
      const senderId = String(payload.sender?._id ?? payload.sender ?? "");
      if (
        receiverId === String(user?.id ?? "") &&
        !pathnameRef.current.endsWith("/messages")
      ) {
        incrementUnread(senderId);
      }
    };

    window.addEventListener("messages:unread-increment", incrementUnreadFromEvent);
    window.addEventListener("messages:conversation-read", clearUnread);
    socket?.on("receive_dm", handleIncomingMessage);

    return () => {
      active = false;
      window.removeEventListener("messages:unread-increment", incrementUnreadFromEvent);
      window.removeEventListener("messages:conversation-read", clearUnread);
      socket?.off("receive_dm", handleIncomingMessage);
    };
  }, [socket, user?.id]);
  
  const handleLogout = async () => {
    await logout();
    navigate("/login", {replace: true});
  };

  const role = user?.role?.toLowerCase();
  const navigationItems = getNavigationByRole(role);
  const isMobileMenuOpen = Boolean(mobileExpandedGroup);
  const totalUnreadMessages = Object.values(unreadMessageCounts).reduce(
    (total, count) => total + count,
    0,
  );

  const displayName = user?.username ?? user?.name ?? "User";
  const displayRole = user?.role ?? "";
  const avatarInitials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside
      className={`flex h-dvh ${
        isMobileMenuOpen
          ? "fixed inset-y-0 left-0 z-50 w-[232px]"
          : "w-[68px]"
      } shrink-0 flex-col border-r border-white/10 bg-[#0d1117] text-slate-300 sm:static sm:w-[232px] ${className}`}
      aria-label="Main sidebar"
    >
      {/* Brand */}
      <div className="flex h-[68px] items-center gap-3 border-b border-white/[0.06] px-4 sm:px-5">
        <div className="size-11 shrink-0 overflow-hidden rounded-[9px]">
          <img src={axioraLogo} alt="AXIORA logo" className="size-full object-cover" />
        </div>
        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-[13px] font-semibold leading-5 text-white">AXIORA</p>
          <p className="truncate text-[11px] leading-4 text-slate-500">WorkOS Platform</p>
        </div>
        <span className="sr-only sm:hidden">WorkOS Platform</span>
      </div>

      {/* Role-based navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 sm:px-3" aria-label="Navigation">
        <p className="mb-2 hidden px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:block">
          Navigation
        </p>
        <ul className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isMessagesItem = item.path?.endsWith("/messages");
            const badgeCount = isMessagesItem ? totalUnreadMessages : ticketsCount;
            const showBadge =
              (isMessagesItem || item.path?.includes("tickets")) && badgeCount > 0;
            const hasChildren = item.children?.length > 0;
            const childIsActive = item.children?.some(
              (child) => pathname === child.path || pathname.startsWith(`${child.path}/`)
            );
            const isExpanded = expandedGroups[item.id] ?? childIsActive;
            const isMobileExpanded = mobileExpandedGroup === item.id;
            const isActive = childIsActive;

            return (
              <li key={item.id}>
                {hasChildren ? (
                  <>
                    <button
                      type="button"
                      title={item.label}
                      aria-label={item.label}
                      aria-expanded={isMobileExpanded || Boolean(isExpanded)}
                      onClick={() => {
                        if (window.matchMedia("(max-width: 639px)").matches) {
                          setMobileExpandedGroup((group) =>
                            group === item.id ? null : item.id
                          );
                          return;
                        }

                        setExpandedGroups((groups) => ({
                          ...groups,
                          [item.id]: !isExpanded,
                        }));
                      }}
                      className={`group relative flex h-9 w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                        isActive
                          ? "bg-[#1c2231] font-medium text-white before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:rounded-full before:bg-[#8b3dff]"
                          : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                      }`}
                    >
                      {Icon && (
                        <Icon className="size-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                      )}
                      <span
                        className={`${
                          isMobileExpanded ? "block" : "hidden sm:block"
                        } flex-1 truncate`}
                      >
                        {item.label}
                      </span>
                      <ChevronDown
                        className={`${
                          isMobileExpanded ? "block" : "hidden sm:block"
                        } size-3.5 shrink-0 transition-transform ${
                          isMobileExpanded || isExpanded ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </button>
                    {(isExpanded || isMobileExpanded) && (
                      <ul
                        className={`${
                          isMobileExpanded ? "space-y-1 pt-1" : "hidden space-y-1 pt-1 sm:block"
                        }`}
                      >
                        {item.children.map((child) => {
                          const ChildIcon = child.icon;
                          return (
                            <li key={child.id}>
                              <NavLink
                                to={child.path}
                                title={child.label}
                                onClick={() => setMobileExpandedGroup(null)}
                                className={({ isActive: childActive }) =>
                                  `group relative flex h-8 w-full items-center gap-3 rounded-[8px] pl-9 pr-3 text-left text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                                    childActive
                                      ? "bg-[#1c2231] font-medium text-white before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:rounded-full before:bg-[#8b3dff]"
                                      : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                                  }`
                                }
                              >
                                {ChildIcon && (
                                  <ChildIcon className="size-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                                )}
                                <span className="truncate">{child.label}</span>
                              </NavLink>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  <NavLink
                    to={item.path}
                    title={item.label}
                    className={({ isActive: linkActive }) =>
                      `group relative flex h-9 w-full items-center gap-3 rounded-[8px] px-3 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                        linkActive
                          ? "bg-[#1c2231] font-medium text-white before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:rounded-full before:bg-[#8b3dff]"
                          : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
                      }`
                    }
                  >
                    {Icon && (
                      <Icon className="size-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                    )}
                    <span className="hidden flex-1 truncate sm:block">{item.label}</span>
                    {showBadge && (
                      <>
                        <span className={`hidden min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] leading-4 sm:block ${
                          isMessagesItem
                            ? "bg-blue-600 font-semibold text-white"
                            : "bg-[#321b65] text-[#b78aff]"
                        }`}>
                          {badgeCount > 99 ? "99+" : badgeCount}
                        </span>
                        <span className="sr-only">
                          , {badgeCount} {isMessagesItem ? "unread messages" : "notifications"}
                        </span>
                      </>
                    )}
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User footer */}
      <div className="border-t border-white/[0.06] p-3 sm:p-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/10 text-[11px] font-medium text-violet-300">
            {avatarInitials}
          </div>
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="truncate text-[12px] font-medium leading-4 text-white">{displayName}</p>
            <p className="truncate text-[10px] leading-4 text-violet-400">{displayRole}</p>
          </div>
          
          <button
            type="button"
            aria-label={`Log out ${displayName}`}
            title="Log out"
            onClick={handleLogout}
            className="cursor-pointer ml-auto flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:ml-0"
          >
            <LogOut className="size-3.5" strokeWidth={1.7} aria-hidden="true" />
          </button>
   
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
