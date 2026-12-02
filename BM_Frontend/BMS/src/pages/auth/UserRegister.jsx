import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/AXIORA.png";
import { useAuth } from "../../context/AuthContext";

const PASSWORD_REQUIREMENTS =
  /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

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
        error instanceof Error ? error.message : "Join request could not be sent.",
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `mt-1.5 h-11 w-full rounded-lg border bg-white px-3 text-sm text-[#29263d] outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 ${
      errors[field] ? "border-red-400" : "border-[#e8e6ef]"
    }`;

  return (
    <main className="min-h-screen bg-[#f7f7fb] px-4 py-8 text-[#29263d] sm:px-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-[500px] flex-col items-center">
        <img
          src={logo}
          alt="Axiora"
          className="h-12 w-12 rounded-lg object-cover"
        />
        <Link
          to="/register"
          className="mt-3 text-xs font-medium text-violet-600 hover:underline"
        >
          Back to workspace options
        </Link>
        <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          Join your team’s workspace
        </h1>
        <p className="mt-2 text-center text-sm text-[#77758a]">
          Connect to your company and create your account.
        </p>

        <section className="mt-6 w-full rounded-2xl border border-[#e7e5ef] bg-white p-5 shadow-sm sm:p-7">
          {serverError && (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            >
              {serverError}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
            >
              {success}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <h2 className="text-base font-semibold">Find your workspace</h2>
            <div className="mt-4">
              <label
                htmlFor="workspaceCode"
                className="text-sm font-medium text-[#38354b]"
              >
                Invite link or workspace code
              </label>
              <input
                id="workspaceCode"
                name="workspaceCode"
                value={form.workspaceCode}
                onChange={handleChange}
                className={inputClass("workspaceCode")}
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
              {errors.workspaceCode ? (
                <p id="workspaceCode-error" className="mt-1 text-xs text-red-600">
                  {errors.workspaceCode}
                </p>
              ) : (
                <p id="workspaceCode-hint" className="mt-1 text-xs text-[#858397]">
                  Ask your company admin for an invite or code.
                </p>
              )}
              <p className="mt-3 rounded-lg bg-[#f3eaff] px-3 py-2.5 text-xs leading-relaxed text-[#6b5684]">
                Already have an invite link? You can also open it directly to join.
              </p>
            </div>

            <div className="my-6 border-t border-[#eeedf3]" />
            <h2 className="text-base font-semibold">Your account</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="username"
                  className="text-sm font-medium text-[#38354b]"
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
                  aria-describedby={errors.username ? "username-error" : undefined}
                />
                {errors.username && (
                  <p id="username-error" className="mt-1 text-xs text-red-600">
                    {errors.username}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="user-email"
                  className="text-sm font-medium text-[#38354b]"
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
                  aria-describedby={errors.email ? "user-email-error" : undefined}
                />
                {errors.email && (
                  <p id="user-email-error" className="mt-1 text-xs text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="user-password"
                  className="text-sm font-medium text-[#38354b]"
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
                      errors.password ? "user-password-error" : "password-hint"
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-3 my-auto h-fit text-xs font-medium text-violet-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.password ? (
                  <p id="user-password-error" className="mt-1 text-xs text-red-600">
                    {errors.password}
                  </p>
                ) : (
                  <p id="password-hint" className="mt-1 text-xs text-[#858397]">
                    At least 8 characters, including a number and a symbol.
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-violet-600 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Joining workspace…" : "Join workspace"}
            </button>
            <p className="mt-3 text-center text-xs text-[#858397]">
              Your invite or code connects you to the right company.
            </p>
          </form>
        </section>

        <p className="mt-5 text-center text-sm text-[#77758a]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-violet-600 hover:underline">
            Log in
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-[#858397]">
          Setting up a company?{" "}
          <Link
            to="/register/company"
            className="font-medium text-violet-600 hover:underline"
          >
            Create a workspace
          </Link>
        </p>
      </div>
    </main>
  );
}
