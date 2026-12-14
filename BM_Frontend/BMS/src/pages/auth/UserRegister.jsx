import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Info,
  KeyRound,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import logo from "../../assets/AXIORA.png";
import { useAuth } from "../../context/AuthContext";

const PASSWORD_REQUIREMENTS = /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function getWorkspaceCode(value) {
  const trimmedValue = value.trim();
  if (!trimmedValue) return "";

  try {
    const inviteUrl = new URL(trimmedValue);
    const code =
      inviteUrl.searchParams.get("workspaceCode") ||
      inviteUrl.searchParams.get("code") ||
      inviteUrl.pathname.split("/").filter(Boolean).pop();
    return code?.trim() ?? "";
  } catch {
    return trimmedValue;
  }
}

function validate(form) {
  const errors = {};

  if (!form.workspaceCode.trim()) {
    errors.workspaceCode = "Workspace code or invite link is required.";
  }
  if (!form.username.trim()) errors.username = "Your name is required.";
  if (!form.email.trim()) {
    errors.email = "Work email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!form.password) {
    errors.password = "Password is required.";
  } else if (!PASSWORD_REQUIREMENTS.test(form.password)) {
    errors.password =
      "Use at least 8 characters, including a number and a symbol.";
  }

  return errors;
}

function getPasswordStrength(password) {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  return score;
}

export default function UserRegister() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    username: "",
    email: "",
    workspaceCode: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setServerError("");
  };

  const handleVerifyFormat = () => {
    const parsed = getWorkspaceCode(form.workspaceCode);
    if (!parsed) {
      setErrors((current) => ({
        ...current,
        workspaceCode: "Workspace code or invite link is required.",
      }));
    } else {
      setErrors((current) => ({ ...current, workspaceCode: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const validationErrors = validate(form);
    setErrors(validationErrors);
    setServerError("");
    setSuccess("");
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim().toLowerCase(),
        workspaceCode: getWorkspaceCode(form.workspaceCode),
        password: form.password,
      });
      setSuccess(
        "Join request submitted. Your company admin must approve it before you can log in.",
      );
      setForm({
        username: "",
        email: "",
        workspaceCode: "",
        password: "",
      });
      setErrors({});
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Join request could not be sent.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] outline-none transition focus:border-[#1d63ed] focus:ring-2 focus:ring-[#1d63ed]/15 ${
      errors[field] ? "border-red-400" : "border-[#dce1ec]"
    }`;

  const parsedCode = getWorkspaceCode(form.workspaceCode);
  const previewMember = form.username.trim() || "Your full name";
  const passwordStrength = getPasswordStrength(form.password);

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fc] text-[#0f172a] lg:flex-row">
      {/* Left Dark Sidebar */}
      <aside className="flex w-full flex-col bg-[#0b1120] px-6 py-7 text-white sm:px-8 lg:w-[370px] lg:shrink-0 lg:px-8 lg:py-8 xl:w-[400px]">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img
              src={logo}
              alt="AXIORA logo"
              className="h-8 w-8 rounded-lg object-cover"
            />
            <div>
              <p className="text-[14px] font-bold leading-none tracking-[0.02em] text-white">
                AXIORA
              </p>
              <p className="mt-1 text-[11px] leading-none text-slate-400">
                WorkOS Platform
              </p>
            </div>
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Options</span>
          </Link>
        </div>

        <div className="mt-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3b82f6]">
            Team invitation
          </p>
          <h1 className="mt-2.5 text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-white">
            Join your team’s workspace
          </h1>
          <p className="mt-3 text-[13.5px] leading-[1.6] text-slate-400">
            Connect to your company with an invite link or code and create your
            member account.
          </p>
        </div>

        {/* Workspace Match Preview */}
        <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400">
              Workspace match
            </span>
            <span className="truncate text-[11px] font-semibold uppercase text-[#60a5fa]">
              {parsedCode || "PENDING CODE"}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d63ed] text-sm font-bold text-white">
              A
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-white">
                AXIORA Workspace
              </p>
              <p className="truncate text-xs text-slate-400">
                Member: {previewMember}
              </p>
            </div>
          </div>

          <div className="my-3.5 h-px w-full bg-white/10" />

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-slate-400">
              {parsedCode
                ? "Invite code detected"
                : "Enter invite code to verify"}
            </span>
            <span className="shrink-0 font-semibold text-slate-200">
              Employee
            </span>
          </div>
        </div>

        {/* Included for Members */}
        <div className="mt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">
            Included for members
          </p>
          <ul className="mt-3.5 flex flex-col gap-3">
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Instant access to assigned tasks &amp; tickets</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Direct team messaging &amp; file sharing</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Personal workload, calendar &amp; sprint updates</span>
            </li>
          </ul>
        </div>

        <div className="mt-auto pt-8">
          <div className="flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>Verified company invite · TLS 1.3</span>
          </div>
        </div>
      </aside>

      {/* Right Main Form Panel */}
      <main className="flex flex-1 flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="mx-auto flex w-full max-w-[680px] items-center justify-between gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1d63ed] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to workspace options</span>
          </Link>

          <p className="text-[13px] text-[#64748b]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#1d63ed] hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>

        <div className="mx-auto my-6 w-full max-w-[680px]">
          <section className="rounded-2xl border border-[#e4e8f0] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] sm:p-8">
            {serverError && (
              <p
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {serverError}
              </p>
            )}
            {success && (
              <p
                role="status"
                className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
              >
                {success}
              </p>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Section 1: Find your workspace */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                      1
                    </span>
                    <h2 className="text-[15px] font-bold text-[#0f172a]">
                      Find your workspace
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#64748b]">
                    Required
                  </span>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="workspaceCode"
                    className="text-[13px] font-semibold text-[#334155]"
                  >
                    Invite link or workspace code
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
                      aria-hidden="true"
                    />
                    <input
                      id="workspaceCode"
                      name="workspaceCode"
                      value={form.workspaceCode}
                      onChange={handleChange}
                      className={`${inputClass("workspaceCode")} pl-9 pr-20`}
                      placeholder="Paste invite link or enter code"
                      autoComplete="url"
                      disabled={loading}
                      aria-invalid={Boolean(errors.workspaceCode)}
                      aria-describedby={
                        errors.workspaceCode
                          ? "workspaceCode-error"
                          : "workspaceCode-hint"
                      }
                    />
                    <button
                      type="button"
                      onClick={handleVerifyFormat}
                      disabled={loading}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md border border-[#dbe6fe] bg-[#eef3ff] px-2.5 py-1 text-xs font-semibold text-[#1d63ed] transition-colors hover:bg-[#e0ebff]"
                    >
                      Verify
                    </button>
                  </div>
                  {errors.workspaceCode ? (
                    <p
                      id="workspaceCode-error"
                      className="mt-1 text-xs text-red-600"
                    >
                      {errors.workspaceCode}
                    </p>
                  ) : (
                    <p
                      id="workspaceCode-hint"
                      className="mt-1.5 text-xs text-[#64748b]"
                    >
                      Ask your company admin for an invite or code.
                    </p>
                  )}

                  <div className="mt-3.5 flex items-center gap-2.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-2.5 text-xs text-[#475569]">
                    <Info
                      className="h-4 w-4 shrink-0 text-[#1d63ed]"
                      aria-hidden="true"
                    />
                    <span>
                      Already have an invite link? You can also open it directly
                      to join.
                    </span>
                  </div>
                </div>
              </div>

              <div className="my-6 h-px w-full bg-[#eef2f6]" />

              {/* Section 2: Your account */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                      2
                    </span>
                    <h2 className="text-[15px] font-bold text-[#0f172a]">
                      Your account
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-[#64748b]">
                    Min 8 chars
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="username"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Full name
                      </label>
                      <input
                        id="username"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        className={inputClass("username")}
                        placeholder="Your full name"
                        autoComplete="name"
                        disabled={loading}
                        aria-invalid={Boolean(errors.username)}
                        aria-describedby={
                          errors.username ? "username-error" : undefined
                        }
                      />
                      {errors.username && (
                        <p
                          id="username-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.username}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="user-email"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Work email
                      </label>
                      <input
                        id="user-email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        className={inputClass("email")}
                        placeholder="you@company.com"
                        autoComplete="email"
                        disabled={loading}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "user-email-error" : undefined
                        }
                      />
                      {errors.email && (
                        <p
                          id="user-email-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="user-password"
                      className="text-[13px] font-semibold text-[#334155]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="user-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={handleChange}
                        className={`${inputClass("password")} pr-14`}
                        placeholder="Create a password"
                        autoComplete="new-password"
                        disabled={loading}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                          errors.password
                            ? "user-password-error"
                            : "password-hint"
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((visible) => !visible)}
                        className="absolute inset-y-0 right-3 my-auto h-fit text-xs font-semibold text-[#1d63ed] hover:text-[#1654d1]"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        aria-pressed={showPassword}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>

                    {/* Password strength bar */}
                    <div
                      className="mt-2.5 grid grid-cols-4 gap-2"
                      aria-hidden="true"
                    >
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full transition-colors ${
                            passwordStrength >= step
                              ? passwordStrength >= 3
                                ? "bg-[#1d63ed]"
                                : "bg-amber-400"
                              : "bg-[#e2e8f0]"
                          }`}
                        />
                      ))}
                    </div>

                    {errors.password ? (
                      <p
                        id="user-password-error"
                        className="mt-1.5 text-xs text-red-600"
                      >
                        {errors.password}
                      </p>
                    ) : (
                      <p
                        id="password-hint"
                        className="mt-1.5 text-xs text-[#64748b]"
                      >
                        At least 8 characters, including a number and a symbol.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1d63ed] text-sm font-semibold text-white transition-colors hover:bg-[#1654d1] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{loading ? "Joining workspace…" : "Join workspace"}</span>
                {!loading && <LogIn className="h-4 w-4" aria-hidden="true" />}
              </button>
              <p className="mt-3 text-center text-xs text-[#64748b]">
                Your invite or code connects you to the right company.
              </p>
            </form>
          </section>
        </div>

        <p className="mx-auto w-full max-w-[680px] text-center text-[13px] text-[#64748b]">
          Setting up a company?{" "}
          <Link
            to="/register/company"
            className="font-semibold text-[#1d63ed] hover:underline"
          >
            Create a workspace
          </Link>
        </p>
      </main>
    </div>
  );
}