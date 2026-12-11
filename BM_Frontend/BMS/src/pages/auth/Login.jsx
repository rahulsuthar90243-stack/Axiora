import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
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
          "Can't reach the server. Check your connection and try again."
        );
      } else if (err instanceof Error) {
        setServerError(
          err.status
            ? statusToMessage(err.status, err.message)
            : err.message
        );
      } else {
        setServerError("Login failed. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `h-12 w-full rounded-lg border bg-white px-3 text-sm text-[#29263d] outline-none transition placeholder:text-[#aaa8b8] focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:bg-[#faf9fc] ${
      hasError ? "border-red-400" : "border-[#e8e6ef]"
    }`;

  return (
    <main className="min-h-screen bg-[#f7f7fb] px-4 py-8 text-[#29263d] sm:px-6 sm:py-12">
      <div className="mx-auto flex w-full max-w-[460px] flex-col items-center">
        <Link
          to="/register"
          aria-label="Axiora registration options"
          className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-600"
        >
          <img
            src={logo}
            alt="Axiora"
            className="h-12 w-12 rounded-lg object-cover"
          />
        </Link>

        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
          Welcome back
        </p>
        <h1 className="mt-2 text-center text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
          Sign in to your workspace
        </h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-[#77758a]">
          Enter your work account details to continue.
        </p>

        <section className="mt-7 w-full rounded-2xl border border-[#e7e5ef] bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-[#faf9fc] px-3.5 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <p className="text-xs leading-relaxed text-[#77758a]">
              Secure sign-in for your Axiora business workspace.
            </p>
          </div>

          {successMessage && (
            <div
              role="status"
              className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
            >
              {successMessage}
            </div>
          )}
          {serverError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-4">
              <label
                className="text-sm font-medium text-[#38354b]"
                htmlFor="email"
              >
                Work email
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#aaa8b8]"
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
                className="text-sm font-medium text-[#38354b]"
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <LockKeyhole
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#aaa8b8]"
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
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-violet-600 transition hover:text-violet-700 disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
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
              className="cursor-pointer flex h-12 w-full items-center justify-center rounded-lg bg-violet-600 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="size-5 animate-spin"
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
                "Sign in"
              )}
            </button>
          </form>
        </section>

        <p className="mt-6 text-center text-sm text-[#77758a]">
          New to Axiora?{" "}
          <Link
            to="/register"
            className="font-semibold text-violet-600 hover:underline"
          >
            Create or join a workspace
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-[#858397]">
          Need access? Ask your company administrator for an invitation.
        </p>
      </div>
    </main>
  );
}