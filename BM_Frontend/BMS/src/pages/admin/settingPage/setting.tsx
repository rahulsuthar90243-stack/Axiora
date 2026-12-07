import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  getCurrentProfile,
  updateCurrentProfile,
} from "../../../services/financeService.js";
import AppearancePreferencesCard, {
  type AppearancePreferences,
  type ThemeMode,
} from "./AppearancePrefCard";
import PersonalInformationCard, {
  type PersonalInformation,
} from "./personalInfo";
import PersonalSettingsSidebar, {
  type SettingsSection,
} from "./personalSetting";


const DEFAULT_PREFERENCES: SettingsPreferences = {
  theme: "light",
  timeZone: "Asia/Kolkata",
  emailNotifications: true,
  productUpdates: false,
};

interface SettingsPreferences extends AppearancePreferences {
  emailNotifications: boolean;
  productUpdates: boolean;
  displayName?: string;
  photoDataUrl?: string;
}

interface ServerProfile {
  _id?: string;
  id?: string;
  username?: string;
  email?: string;
  role?: string;
  emailVerified?: boolean;
  companyId?: string | { workspaceCode?: string } | null;
}

function getStorageKey(userId: string): string {
  return `bms-settings-${userId}`;
}

function readPreferences(userId: string): SettingsPreferences {
  const saved = window.localStorage.getItem(getStorageKey(userId));
  if (!saved) return DEFAULT_PREFERENCES;

  const parsed: unknown = JSON.parse(saved);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Saved settings have an invalid format.");
  }

  const data = parsed as Partial<SettingsPreferences>;
  const theme: ThemeMode =
    data.theme === "dark" || data.theme === "system" ? data.theme : "light";

  return {
    ...DEFAULT_PREFERENCES,
    theme,
    timeZone:
      typeof data.timeZone === "string"
        ? data.timeZone
        : DEFAULT_PREFERENCES.timeZone,
    emailNotifications:
      typeof data.emailNotifications === "boolean"
        ? data.emailNotifications
        : DEFAULT_PREFERENCES.emailNotifications,
    productUpdates:
      typeof data.productUpdates === "boolean"
        ? data.productUpdates
        : DEFAULT_PREFERENCES.productUpdates,
    displayName:
      typeof data.displayName === "string" ? data.displayName : undefined,
    photoDataUrl:
      typeof data.photoDataUrl === "string" ? data.photoDataUrl : undefined,
  };
}

function roleLabel(role?: string): string {
  if (!role) return "Member";
  return role
    .split(/[\s_-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function SettingsPage() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const isManager =
    user !== null && "role" in user && user.role === "manager";
  const [profile, setProfile] = useState<PersonalInformation | null>(null);
  const [savedProfile, setSavedProfile] = useState<PersonalInformation | null>(null);
  const [preferences, setPreferences] = useState<SettingsPreferences>(DEFAULT_PREFERENCES);
  const [savedPreferences, setSavedPreferences] = useState<SettingsPreferences>(DEFAULT_PREFERENCES);
  const [profileId, setProfileId] = useState("");
  const [activeSection, setActiveSection] = useState<SettingsSection>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoProcessing, setPhotoProcessing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const dirtyRef = useRef(false);
  const photoRequestRef = useRef(0);
  const toastTimeoutRef = useRef<number | null>(null);

  const loadProfile = useCallback(async (signal?: AbortSignal) => {
    try {
      const user = (await getCurrentProfile(signal)) as ServerProfile;
      const userId = user._id ?? user.id;
      if (!userId) {
        throw new Error("Your profile response did not include an account ID.");
      }

      const nextProfile: PersonalInformation = {
        fullName: user.username ?? "",
        displayName: user.username ?? "",
        email: user.email ?? "",
        emailVerified: Boolean(user.emailVerified),
        accountRole: roleLabel(user.role),
        workspaceCode:
          typeof user.companyId === "object" && user.companyId
            ? user.companyId.workspaceCode ?? ""
            : "",
      };

      let nextPreferences = DEFAULT_PREFERENCES;
      let preferenceError = "";
      try {
        nextPreferences = readPreferences(userId);
      } catch (storageError) {
        preferenceError = `Profile loaded, but saved preferences could not be read: ${getErrorMessage(
            storageError,
            "unknown storage error",
          )}`;
      }

      setProfileId(userId);
      setSavedProfile(nextProfile);
      if (!dirtyRef.current) {
        setPreferences(nextPreferences);
        setSavedPreferences(nextPreferences);
        setProfile({
          ...nextProfile,
          displayName: nextPreferences.displayName ?? nextProfile.displayName,
          photoUrl: nextPreferences.photoDataUrl,
        });
      }
      setHasLoaded(true);
      setError(preferenceError);
    } catch (requestError) {
      if (requestError instanceof Error && requestError.name === "AbortError") {
        return;
      }
      setError(getErrorMessage(requestError, "Unable to load your profile."));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadProfile(controller.signal);
    const intervalId = window.setInterval(() => {
      void loadProfile();
    }, 60_000);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, [loadProfile]);

  const handleProfileChange = (next: PersonalInformation) => {
    dirtyRef.current = true;
    setProfile(next);
    setSaveMessage("");
  };

  const handlePhotoSelect = (file: File) => {
    const requestId = photoRequestRef.current + 1;
    photoRequestRef.current = requestId;
    dirtyRef.current = true;
    setSaveMessage("");
    setPhotoProcessing(true);
    const reader = new FileReader();
    reader.onload = () => {
      const photoDataUrl = reader.result;
      if (
        photoRequestRef.current === requestId &&
        typeof photoDataUrl === "string"
      ) {
        setPreferences((current) => ({
          ...current,
          photoDataUrl,
        }));
      }
      if (photoRequestRef.current === requestId) setPhotoProcessing(false);
    };
    reader.onerror = () => {
      if (photoRequestRef.current !== requestId) return;
      setPhotoProcessing(false);
      setError("The selected photo could not be read.");
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoRemove = () => {
    photoRequestRef.current += 1;
    setPhotoProcessing(false);
    dirtyRef.current = true;
    setPreferences((current) => ({ ...current, photoDataUrl: undefined }));
  };

  const handlePreferenceChange = (next: AppearancePreferences) => {
    dirtyRef.current = true;
    setPreferences((current) => ({ ...current, ...next }));
    setSaveMessage("");
  };

  const handleSave = async () => {
    if (!profile || !savedProfile || !profileId) return;
    setSaving(true);
    setError("");
    setSaveMessage("");

    try {
      const nextPreferences = {
        ...preferences,
        displayName: profile.displayName,
        photoDataUrl: profile.photoUrl ? preferences.photoDataUrl : undefined,
      };
      const updates: { username?: string; email?: string } = {};
      const profileChanged =
        profile.fullName.trim() !== savedProfile.fullName ||
        profile.email.trim() !== savedProfile.email;
      const preferencesChanged =
        nextPreferences.theme !== savedPreferences.theme ||
        nextPreferences.timeZone !== savedPreferences.timeZone ||
        nextPreferences.emailNotifications !==
          savedPreferences.emailNotifications ||
        nextPreferences.productUpdates !== savedPreferences.productUpdates ||
        nextPreferences.displayName !==
          (savedPreferences.displayName ?? savedProfile.displayName) ||
        nextPreferences.photoDataUrl !== savedPreferences.photoDataUrl;

      if (!profileChanged && !preferencesChanged) {
        dirtyRef.current = false;
        return;
      }

      if (!profile.fullName.trim() || !profile.email.trim()) {
        throw new Error("Name and email address are required.");
      }
      if (profile.fullName.trim() !== savedProfile.fullName) {
        updates.username = profile.fullName.trim();
      }
      if (profile.email.trim() !== savedProfile.email) {
        updates.email = profile.email.trim();
      }
      if (Object.keys(updates).length > 0) {
        await updateCurrentProfile(updates);
      }

      window.localStorage.setItem(
        getStorageKey(profileId),
        JSON.stringify(nextPreferences),
      );

      const nextSavedProfile = {
        ...profile,
        fullName: profile.fullName.trim(),
        email: profile.email.trim(),
      };
      setProfile(nextSavedProfile);
      setSavedProfile(nextSavedProfile);
      setPreferences(nextPreferences);
      setSavedPreferences(nextPreferences);
      dirtyRef.current = false;
      setSaveMessage("Your changes have been saved.");
      if (toastTimeoutRef.current !== null) {
        window.clearTimeout(toastTimeoutRef.current);
      }
      toastTimeoutRef.current = window.setTimeout(() => {
        setSaveMessage("");
        toastTimeoutRef.current = null;
      }, 3500);
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Unable to save your changes."));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!savedProfile) return;
    dirtyRef.current = false;
    setPreferences(savedPreferences);
    setProfile({
      ...savedProfile,
      displayName: savedPreferences.displayName ?? savedProfile.displayName,
      photoUrl: savedPreferences.photoDataUrl,
    });
    setSaveMessage("");
    setError("");
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (logoutError) {
      setError(getErrorMessage(logoutError, "Unable to log out."));
    }
  };

  if (loading && !hasLoaded) {
    return (
      <section
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
      >
        Loading your settings…
      </section>
    );
  }

  if (!profile || !savedProfile) {
    return (
      <section
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700"
      >
        <p className="font-semibold">Settings could not be loaded.</p>
        <p className="mt-1">{error || "Your profile is unavailable."}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadProfile();
          }}
          className="mt-3 rounded-lg bg-violet-600 px-4 py-2 font-medium text-white hover:bg-violet-700"
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile and preferences for your{" "}
          {profile.accountRole.toLowerCase()} account.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <PersonalSettingsSidebar
          activeSection={activeSection}
          onSelect={setActiveSection}
          onSwitchAccount={() => void handleLogout()}
          onLogout={() => void handleLogout()}
          className="lg:sticky lg:top-6"
        />

        <main className="min-w-0 flex-1 space-y-5">
          {(activeSection === "profile" || activeSection === "account") && (
            <PersonalInformationCard
              value={profile}
              onChange={handleProfileChange}
              onPhotoSelect={handlePhotoSelect}
              onPhotoRemove={handlePhotoRemove}
            />
          )}

          {(activeSection === "profile" || activeSection === "theme") && (
            <AppearancePreferencesCard
              value={{
                theme: preferences.theme,
                timeZone: preferences.timeZone,
              }}
              onChange={handlePreferenceChange}
              profileSettingsHref="#profile"
            />
          )}

          {activeSection === "notifications" && (
            <section
              className="rounded-xl border border-slate-200 bg-white"
              aria-labelledby="notifications-heading"
            >
              <header className="border-b border-slate-200 px-6 py-4">
                <h2
                  id="notifications-heading"
                  className="text-base font-semibold text-slate-900"
                >
                  Notifications
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Choose which updates you receive.
                </p>
              </header>
              <div className="divide-y divide-slate-100 px-6">
                {[
                  {
                    key: "emailNotifications" as const,
                    label: "Account and activity emails",
                    description: "Important account, security, and activity updates.",
                  },
                  {
                    key: "productUpdates" as const,
                    label: "Product updates",
                    description: "Tips and announcements about new features.",
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="block text-sm font-medium text-slate-800">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {item.description}
                      </span>
                    </span>
                    <input
                      type="checkbox"
                      checked={preferences[item.key]}
                      onChange={(event) => {
                        dirtyRef.current = true;
                        setPreferences((current) => ({
                          ...current,
                          [item.key]: event.target.checked,
                        }));
                        setSaveMessage("");
                      }}
                      className="size-4 accent-violet-600"
                    />
                  </label>
                ))}
              </div>
            </section>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Info size={14} aria-hidden="true" />
              <span>
                Profile changes sync to your account; preferences are saved on
                this device.
              </span>
            </div>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving || photoProcessing}
                className={`h-9 rounded-lg px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${
                  isManager
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-violet-600 hover:bg-violet-700"
                }`}
              >
                {saving ? "Saving…" : photoProcessing ? "Processing photo…" : "Save changes"}
              </button>
            </div>
          </footer>
        </main>
      </div>
      {saveMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-5 z-50 flex items-center gap-3 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm text-emerald-800 shadow-lg"
        >
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <span>{saveMessage}</span>
          <button
            type="button"
            aria-label="Dismiss save confirmation"
            onClick={() => setSaveMessage("")}
            className="ml-1 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}