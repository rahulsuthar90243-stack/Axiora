import React, { useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";

export interface AppearancePreferences {
  theme: ThemeMode;
  timeZone: string;
}

interface Option {
  value: string;
  label: string;
}

/** Language is fixed and shown as a disabled field. */
const DEFAULT_LANGUAGE = "English (United States)";

const TIME_ZONES: Option[] = [
  { value: "Asia/Kolkata", label: "(UTC+05:30) Kolkata" },
  { value: "UTC", label: "(UTC+00:00) UTC" },
  { value: "Europe/London", label: "(UTC+00:00) London" },
  { value: "Europe/Berlin", label: "(UTC+01:00) Berlin" },
  { value: "Asia/Dubai", label: "(UTC+04:00) Dubai" },
  { value: "Asia/Singapore", label: "(UTC+08:00) Singapore" },
  { value: "Asia/Tokyo", label: "(UTC+09:00) Tokyo" },
  { value: "America/New_York", label: "(UTC-05:00) New York" },
  { value: "America/Los_Angeles", label: "(UTC-08:00) Los Angeles" },
];

const DEFAULT_VALUE: AppearancePreferences = {
  theme: "light",
  timeZone: "Asia/Kolkata",
};

/* ---------- Theme preview thumbnails ---------- */

function MiniSidebar() {
  return (
    <div className="flex w-[22%] flex-col gap-1.5 bg-slate-900 p-2">
      <span className="h-1.5 w-3 rounded-sm bg-violet-500" />
      <span className="h-[3px] w-full rounded-full bg-violet-500" />
      <span className="h-[3px] w-4/5 rounded-full bg-slate-500" />
      <span className="h-[3px] w-4/5 rounded-full bg-slate-500" />
      <span className="h-[3px] w-4/5 rounded-full bg-slate-500" />
    </div>
  );
}

function MiniContent({ dark }: { dark: boolean }) {
  return (
    <div
      className={`flex flex-1 flex-col gap-2 p-2 ${
        dark ? "bg-slate-900" : "bg-slate-100"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`h-[3px] w-1/3 rounded-full ${
            dark ? "bg-slate-300" : "bg-slate-400"
          }`}
        />
        <span className="h-[3px] w-1/5 rounded-full bg-violet-500" />
      </div>
      <div
        className={`flex-1 rounded ${dark ? "bg-slate-700" : "bg-white"}`}
      />
    </div>
  );
}

function ThemePreview({ mode }: { mode: ThemeMode }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[68px] w-full overflow-hidden rounded-md"
    >
      <MiniSidebar />
      <MiniContent dark={mode === "dark"} />
      {mode === "system" && (
        // Right half of the preview is dark to show "follows device"
        <div className="absolute inset-y-0 right-0 flex w-1/3 flex-col gap-2 bg-slate-800 p-2">
          <span className="ml-auto h-[3px] w-1/2 rounded-full bg-violet-500" />
          <div className="flex-1 rounded bg-slate-600" />
        </div>
      )}
    </div>
  );
}

/* ---------- Select field ---------- */

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  id: string;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-semibold text-slate-900"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
      </div>
    </div>
  );
}

/* ---------- Main component ---------- */

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: "light", label: "Light" },
  { mode: "dark", label: "Dark" },
  { mode: "system", label: "System" },
];

interface AppearancePreferencesCardProps {
  /** Optional. If omitted, the card manages its own state. */
  value?: AppearancePreferences;
  onChange?: (next: AppearancePreferences) => void;
  /** Where the "profile settings page" link goes */
  profileSettingsHref?: string;
  className?: string;
}

export default function AppearancePreferencesCard({
  value: controlledValue,
  onChange: onChangeProp,
  profileSettingsHref = "#profile",
  className = "",
}: AppearancePreferencesCardProps) {
  const [internalValue, setInternalValue] = useState<AppearancePreferences>(DEFAULT_VALUE);
  const value = controlledValue ?? internalValue;

  const update = <K extends keyof AppearancePreferences>(
    key: K,
    next: AppearancePreferences[K]
  ) => {
    const merged = { ...value, [key]: next };
    if (controlledValue === undefined) setInternalValue(merged);
    onChangeProp?.(merged);
  };

  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white px-6 py-5 ${className}`}
      aria-labelledby="appearance-heading"
    >
      <h2
        id="appearance-heading"
        className="text-base font-semibold text-slate-900"
      >
        Appearance &amp; preferences
      </h2>
      <p className="mt-0.5 text-xs text-slate-400">
        Make WorkOS feel right for you.
      </p>

      {/* Theme picker */}
      <div
        role="radiogroup"
        aria-label="Theme"
        className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {THEME_OPTIONS.map(({ mode, label }) => {
          const selected = value.theme === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => update("theme", mode)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                selected
                  ? "border-violet-500 bg-violet-50/60"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <ThemePreview mode={mode} />
              <div className="mt-2.5 flex items-center justify-between px-0.5">
                <span
                  className={`text-xs ${
                    selected
                      ? "font-semibold text-violet-700"
                      : "text-slate-500"
                  }`}
                >
                  {label}
                </span>
                {selected ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-white">
                    <Check size={10} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="h-4 w-4 rounded-full border border-slate-300" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      <hr className="my-5 border-t border-slate-200" />

      {/* Language + time zone */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-0">
        <div className="sm:pr-6">
          <label
            htmlFor="language"
            className="mb-1.5 block text-sm font-semibold text-slate-900"
          >
            Language
          </label>
          <div className="relative">
            <select
              id="language"
              disabled
              aria-describedby="language-help"
              value={DEFAULT_LANGUAGE}
              onChange={() => {}}
              className="h-11 w-full cursor-not-allowed appearance-none rounded-lg border border-slate-200 bg-slate-100 px-3 pr-10 text-sm text-slate-400"
            >
              <option value={DEFAULT_LANGUAGE}>{DEFAULT_LANGUAGE}</option>
            </select>
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </div>
          <p id="language-help" className="mt-3 text-sm text-slate-500">
            Configure your language settings in your{" "}
            <a
              href={profileSettingsHref}
              className="text-blue-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
            >
              profile settings page
            </a>
            .
          </p>
        </div>
        <SelectField
          id="time-zone"
          label="Time zone"
          value={value.timeZone}
          options={TIME_ZONES}
          onChange={(v) => update("timeZone", v)}
          className="sm:border-l sm:border-slate-200 sm:pl-6"
        />
      </div>
    </section>
  );
}

/* Usage:
 *
 * // Standalone (manages its own state)
 * <AppearancePreferencesCard />
 *
 * // Controlled (so your Save / Cancel buttons can use the same state)
 * const [prefs, setPrefs] = useState<AppearancePreferences>({
 *   theme: "light",
 *  *   timeZone: "Asia/Kolkata",
 * });
 * <AppearancePreferencesCard value={prefs} onChange={setPrefs} />
 */