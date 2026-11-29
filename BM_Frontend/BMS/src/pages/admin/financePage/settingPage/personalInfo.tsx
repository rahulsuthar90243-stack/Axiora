import React, { useRef, useState } from "react";
import { Check, Lock } from "lucide-react";

export interface PersonalInformation {
  fullName: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  accountRole: string;
  workspaceCode: string;
  /** Object URL or remote URL. Empty/undefined shows initials. */
  photoUrl?: string;
}

interface PersonalInformationCardProps {
  /** Optional. If omitted, the card manages its own state. */
  value?: PersonalInformation;
  onChange?: (next: PersonalInformation) => void;
  /** Called with the chosen file so the parent can upload it */
  onPhotoSelect?: (file: File) => void;
  onPhotoRemove?: () => void;
  className?: string;
}

const DEFAULT_VALUE: PersonalInformation = {
  fullName: "Rahul Suthar",
  displayName: "Rahul",
  email: "rahulsuthar90243@gmail.com",
  emailVerified: true,
  accountRole: "Administrator",
  workspaceCode: "",
};

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200";

const outlineButtonClass =
  "cursor-pointer h-8 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400";

export default function PersonalInformationCard({
  value: controlledValue,
  onChange: onChangeProp,
  onPhotoSelect,
  onPhotoRemove,
  className = "",
}: PersonalInformationCardProps) {
  const [internalValue, setInternalValue] =
    useState<PersonalInformation>(DEFAULT_VALUE);
  const value = controlledValue ?? internalValue;
  const onChange = (next: PersonalInformation) => {
    if (controlledValue === undefined) setInternalValue(next);
    onChangeProp?.(next);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const update = <K extends keyof PersonalInformation>(
    key: K,
    next: PersonalInformation[K]
  ) => onChange({ ...value, [key]: next });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setPhotoError("Use a JPG, GIF or PNG file.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Photo must be 2 MB or smaller.");
      return;
    }

    setPhotoError(null);
    onChange({ ...value, photoUrl: URL.createObjectURL(file) });
    onPhotoSelect?.(file);
  };

  const handleRemove = () => {
    setPhotoError(null);
    onChange({ ...value, photoUrl: undefined });
    onPhotoRemove?.();
  };

  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white ${className}`}
      aria-labelledby="personal-info-heading"
    >
      <header className="border-b border-slate-200 px-6 py-4">
        <h2
          id="personal-info-heading"
          className="text-base font-semibold text-slate-900"
        >
          Personal information
        </h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Update your photo and personal details.
        </p>
      </header>

      <div className="px-6 py-6">
        {/* Profile photo */}
        <div className="flex items-center gap-5">
          {value.photoUrl ? (
            <img
              src={value.photoUrl}
              alt={`${value.displayName || value.fullName} profile photo`}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-600 text-xl font-semibold text-white"
            >
              {getInitials(value.fullName)}
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-slate-900">Profile photo</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              JPG, GIF or PNG. Up to 2 MB.
            </p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className={outlineButtonClass}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload photo
              </button>
              <button
                type="button"
                className={outlineButtonClass}
                onClick={handleRemove}
                disabled={!value.photoUrl}
              >
                Remove
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif"
              className="hidden"
              onChange={handleFile}
            />
            {photoError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                {photoError}
              </p>
            )}
          </div>
        </div>

        {/* Fields */}
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="full-name"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Full name
            </label>
            <input
              id="full-name"
              type="text"
              autoComplete="name"
              className={inputClass}
              value={value.fullName}
              onChange={(e) => update("fullName", e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="display-name"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              autoComplete="nickname"
              className={inputClass}
              value={value.displayName}
              onChange={(e) => update("displayName", e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Email address
            </label>
            <div className="relative">
              <input
                id="email"
                type="email"
                autoComplete="email"
                aria-describedby="email-help"
                className={`${inputClass} ${value.emailVerified ? "pr-24" : ""}`}
                value={value.email}
                onChange={(e) => update("email", e.target.value)}
              />
              {value.emailVerified && (
                <span className="pointer-events-none absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  <Check size={12} />
                  Verified
                </span>
              )}
            </div>
            <p id="email-help" className="mt-1.5 text-[11px] text-slate-400">
              Your email is used for account access and important updates.
            </p>
          </div>

          <div>
            <label
              htmlFor="account-role"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Account role
            </label>
            <div className="relative">
              <input
                id="account-role"
                type="text"
                readOnly
                disabled
                aria-describedby="role-help"
                className={`${inputClass} cursor-not-allowed bg-slate-100 pr-9 text-slate-400`}
                value={value.accountRole}
              />
              <Lock
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
            <p id="role-help" className="mt-1.5 text-[11px] text-slate-400">
              Managed by your workspace admin.
            </p>
          </div>

          <div>
            <label
              htmlFor="workspace-code"
              className="mb-1.5 block text-xs font-medium text-slate-600"
            >
              Workspace code
            </label>
            <div className="relative">
              <input
                id="workspace-code"
                type="text"
                readOnly
                disabled
                className={`${inputClass} cursor-not-allowed bg-slate-100 pr-9 text-slate-400`}
                value={value.workspaceCode}
              />
              <Lock
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              Managed by your workspace admin.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Usage:
 *
 * const [info, setInfo] = useState<PersonalInformation>({
 *   fullName: "Rahul Suthar",
 *   displayName: "Rahul",
 *   email: "rahulsuthar90243@gmail.com",
 *   emailVerified: true,
 *   accountRole: "Administrator",
 *   workspaceCode: "ACME123",
 * });
 *
 * <PersonalInformationCard value={info} onChange={setInfo} />
 */