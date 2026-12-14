import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import logo from "../../assets/AXIORA.png";
import { useAuth } from "../../context/AuthContext";

const REDIRECT_AFTER_LOGIN = "/"; // change to your dashboard route
const REDIRECT_DELAY_MS = 800;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errs = {};
  const email = form.email.trim();

  if (!email) {
    errs.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email)) {
    errs.email = "Enter a valid email address";
  }

  if (!form.password) {
    errs.password = "Password is required";
  }

  return errs;
}

function statusToMessage(status, serverMessage) {
  if (serverMessage) return serverMessage;
  switch (status) {
    case 400:
      return "Please check your email and password and try again.";
    case 401:
      return "Incorrect email or password.";
    case 403:
      return "Your account doesn't have access. Contact support.";
    case 429:
      return "Too many attempts. Wait a minute and try again.";
    default:
      return status >= 500
        ? "Something went wrong on our side. Try again shortly."
        : "Login failed. Try again.";
  }
}

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const abortRef = useRef(null);
  const redirectTimer = useRef(undefined);

  // Cancel in-flight request and pending redirect on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      window.clearTimeout(redirectTimer.current);
    };
  }, []);

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear stale feedback as soon as the user edits
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (serverError) setServerError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setServerError("");
    setSuccessMessage("");

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      // Move focus to the first invalid field
      const firstInvalid = validationErrors.email ? "email" : "password";
      const el = document.getElementById(firstInvalid);
      if (el) el.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await login(form, { signal: controller.signal });

      setSuccessMessage("Login successful! Redirecting…");
      setForm({ email: "", password: "" });

      redirectTimer.current = window.setTimeout(() => {
        navigate(REDIRECT_AFTER_LOGIN, { replace: true });
      }, REDIRECT_DELAY_MS);
    } catch (err) {
      if (err && err.name === "AbortError") return;

      if (err instanceof TypeError) {
        // fetch throws TypeError on network failure / CORS block
        setServerError(
          "Can't reach the server. Check your connection and try again.",
        );
      } else if (err instanceof Error) {
        setServerError(
          err.status
            ? statusToMessage(err.status, err.message)
            : err.message,
        );
      } else {
        setServerError("Login failed. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `h-11 w-full rounded-lg border bg-white px-3 text-[13.5px] text-[#0f172a] outline-none transition placeholder:text-[#94a3b8] focus:border-[#1d63ed] focus:ring-2 focus:ring-[#1d63ed]/15 disabled:cursor-not-allowed disabled:bg-[#f8fafc] ${
      hasError ? "border-red-400" : "border-[#dce1ec]"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fc] text-[#0f172a] lg:flex-row">
      {/* Left Dark Sidebar */}
      <aside className="flex w-full flex-col bg-[#0b1120] px-6 py-7 text-white sm:px-8 lg:w-[370px] lg:shrink-0 lg:px-8 lg:py-8 xl:w-[400px]">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/register"
            aria-label="Axiora registration options"
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6]"
          >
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
            Welcome back
          </p>
          <h1 className="mt-2.5 text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-white">
            Sign in to your workspace
          </h1>
          <p className="mt-3 text-[13.5px] leading-[1.6] text-slate-400">
            Enter your work account details to access your team’s projects,
            tasks, and reports.
          </p>
        </div>

        {/* Session Security Card */}
        <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400">
              Session security
            </span>
            <span className="text-[11px] font-semibold text-[#60a5fa]">
              TLS 1.3
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d63ed] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-white">
                Axiora Business Workspace
              </p>
              <p className="truncate text-xs text-slate-400">
                Protected by role-based access
              </p>
            </div>
          </div>
        </div>

        {/* Pick Up Where You Left Off */}
        <div className="mt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">
            Pick up where you left off
          </p>
          <ul className="mt-3.5 flex flex-col gap-3">
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Manager reports &amp; workload alerts</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Direct team messages &amp; task threads</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Real-time ticket SLA &amp; sprint tracking</span>
            </li>
          </ul>
        </div>

        <div className="mt-auto pt-8">
          <div className="flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>SOC 2 Type II · Encrypted session</span>
          </div>
        </div>
      </aside>

      {/* Right Main Form Panel */}
      <main className="flex flex-1 flex-col justify-between px-4 py-6 sm:px-8 lg:px-12 lg:py-8">
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-4 lg:max-w-[680px]">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1d63ed] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to workspace options</span>
          </Link>

          <p className="text-[13px] text-[#64748b]">
            New to Axiora?{" "}
            <Link
              to="/register/company"
              className="font-semibold text-[#1d63ed] hover:underline"
            >
              Create workspace
            </Link>
          </p>
        </div>

        <div className="mx-auto my-8 w-full max-w-[480px]">
          <section className="rounded-2xl border border-[#e4e8f0] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] sm:p-8">
            <div className="mb-6 flex items-center gap-3 rounded-xl border border-[#e2e8f0] bg-[#f4f7ff] px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1ff] text-[#1d63ed]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs leading-relaxed text-[#475569]">
                Secure sign-in for your Axiora business workspace.
              </p>
            </div>

            {successMessage && (
              <div
                role="status"
                className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800"
              >
                {successMessage}
              </div>
            )}
            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-4">
                <label
                  className="text-[13px] font-semibold text-[#334155]"
                  htmlFor="email"
                >
                  Work email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
                    aria-hidden="true"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange("email")}
                    className={`${inputClass(!!errors.email)} pl-10`}
                    disabled={submitting}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                  />
                </div>
                {errors.email && (
                  <p id="email-error" className="mt-1 text-xs text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="mb-6">
                <label
                  className="text-[13px] font-semibold text-[#334155]"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <LockKeyhole
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange("password")}
                    className={`${inputClass(!!errors.password)} pl-10 pr-12`}
                    disabled={submitting}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={submitting}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-[#1d63ed] transition hover:text-[#1654d1] disabled:opacity-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="password-error" className="mt-1 text-xs text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || !!successMessage}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1d63ed] text-sm font-semibold text-white transition-colors hover:bg-[#1654d1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d63ed] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-5 w-5 animate-spin"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 2a10 10 0 0 1 9.95 8.129l-1.84.454a8 8 0 1 0-16.29 0l-1.84-.454A10 10 0 0 1 12 2z"
                      />
                    </svg>
                    <span>Signing in…</span>
                  </span>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>
          </section>
        </div>

        <div className="mx-auto w-full max-w-[480px] text-center">
          <p className="text-[13.5px] text-[#475569]">
            New to Axiora?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#1d63ed] hover:underline"
            >
              Create or join a workspace
            </Link>
          </p>
          <p className="mt-1.5 text-xs text-[#64748b]">
            Need access? Ask your company administrator for an invitation.
          </p>
        </div>
      </main>
    </div>
  );
}