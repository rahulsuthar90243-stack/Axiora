import React from "react";
import {
  User,
  ShieldCheck,
  Contrast,
  Bell,
  ArrowLeftRight,
  LogOut,
} from "lucide-react";

export type SettingsSection =
  | "profile"
  | "account"
  | "theme"
  | "notifications";

interface NavItem {
  id: SettingsSection;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account settings", icon: ShieldCheck },
  { id: "theme", label: "Theme", icon: Contrast },
  { id: "notifications", label: "Notifications", icon: Bell },
];

interface PersonalSettingsSidebarProps {
  /** Currently selected section */
  activeSection: SettingsSection;
  /** Called when a nav item is clicked */
  onSelect: (section: SettingsSection) => void;
  onSwitchAccount?: () => void;
  onLogout?: () => void;
  className?: string;
}

export default function PersonalSettingsSidebar({
  activeSection,
  onSelect,
  onSwitchAccount,
  onLogout,
  className = "",
}: PersonalSettingsSidebarProps) {
  return (
    <aside className={`w-[170px] shrink-0 ${className}`}>
      <nav aria-label="Personal settings">
        <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-wide text-slate-400">
          Personal settings
        </p>

        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = id === activeSection;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSelect(id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`cursor-pointer flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isActive
                      ? "bg-violet-100 font-semibold text-violet-700"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                  }`}
                >
                  <Icon
                    size={16}
                    className={isActive ? "text-violet-600" : "text-slate-400"}
                  />
                  {label}
                </button>
              </li>
            );
          })}
        </ul>

        <hr className="my-4 border-t border-slate-200" />

        <ul className="flex flex-col gap-1">
          <li>
            <button
              type="button"
              onClick={onSwitchAccount}
              className="cursor-pointer flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              <ArrowLeftRight size={16} className="text-slate-400" />
              Switch account
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={onLogout}
              className="cursor-pointer flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <LogOut size={16} />
              Log out
            </button>
          </li>
        </ul>
      </nav>

      <div className="mt-8 rounded-lg bg-slate-100 p-3">
        <ShieldCheck size={14} className="mb-2 text-slate-500" />
        <p className="text-[11px] font-semibold text-slate-700">
          Your space, your settings
        </p>
        <p className="mt-1 text-[11px] leading-snug text-slate-400">
          These preferences apply to your personal account only.
        </p>
      </div>
    </aside>
  );
}

/* Usage:
 *
 * const [section, setSection] = useState<SettingsSection>("profile");
 *
 * <PersonalSettingsSidebar
 *   activeSection={section}
 *   onSelect={setSection}
 *   onSwitchAccount={() => {}}
 *   onLogout={() => {}}
 * />
 */