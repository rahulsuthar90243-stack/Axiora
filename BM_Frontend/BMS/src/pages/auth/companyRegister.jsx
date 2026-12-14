import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import logo from "../../assets/AXIORA.png";
import { useAuth } from "../../context/AuthContext";

const PASSWORD_REQUIREMENTS = /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form) {
  const errors = {};

  if (!form.companyName.trim()) errors.companyName = "Company name is required.";
  if (!form.companyEmail.trim()) {
    errors.companyEmail = "Company email is required.";
  } else if (!EMAIL_REGEX.test(form.companyEmail.trim())) {
    errors.companyEmail = "Enter a valid company email.";
  }
  if (!form.username.trim()) errors.username = "Your name is required.";
  if (!form.email.trim()) {
    errors.email = "Admin email is required.";
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Enter a valid admin email.";
  }
  if (!form.phone.trim()) errors.phone = "Phone number is required.";
  if (!form.address.trim()) errors.address = "Address is required.";
  if (!form.city.trim()) errors.city = "City is required.";
  if (!form.state.trim()) errors.state = "State is required.";
  if (!form.country.trim()) errors.country = "Country is required.";
  if (!form.password) {
    errors.password = "Password is required.";
  } else if (!PASSWORD_REQUIREMENTS.test(form.password)) {
    errors.password =
      "Use at least 8 characters, including a number and a symbol.";
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = "Passwords do not match.";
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

export default function CompanyRegister() {
  const navigate = useNavigate();
  const { registerCompany } = useAuth();
  const [form, setForm] = useState({
    companyName: "",
    companyEmail: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [createdWorkspaceCode, setCreatedWorkspaceCode] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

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
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      const result = await registerCompany({
        companyName: form.companyName.trim(),
        companyEmail: form.companyEmail.trim().toLowerCase(),
        contactDetails: {
          username: form.username.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim(),
          password: form.password,
        },
      });
      const workspaceCode = result?.company?.workspaceCode;
      if (typeof workspaceCode !== "string" || !workspaceCode.trim()) {
        throw new Error(
          "Workspace was created, but its code was not returned. Please contact support.",
        );
      }
      setCreatedWorkspaceCode(workspaceCode);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Workspace could not be created.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(createdWorkspaceCode);
      setCopyMessage("Workspace code copied.");
    } catch {
      setCopyMessage("Copy is unavailable. Select and copy the code above.");
    }
  };

  const inputClass = (field) =>
    `mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] outline-none transition focus:border-[#1d63ed] focus:ring-2 focus:ring-[#1d63ed]/15 ${
      errors[field] ? "border-red-400" : "border-[#dce1ec]"
    }`;

  const previewName = form.companyName.trim() || "Acme Inc.";
  const previewAdmin = form.username.trim() || "Your full name";
  const previewSlug =
    previewName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "acme-inc";
  const previewCode = `AXR-${previewSlug
    .split("-")[0]
    .slice(0, 4)
    .toUpperCase()}`;
  const previewInitial = previewName.charAt(0).toUpperCase() || "A";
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
            Company setup
          </p>
          <h1 className="mt-2.5 text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-white">
            Create your company workspace
          </h1>
          <p className="mt-3 text-[13.5px] leading-[1.6] text-slate-400">
            Set up your organization, admin profile, and security credentials to
            launch your team hub.
          </p>
        </div>

        {/* Live Workspace Preview */}
        <div className="mt-7 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400">
              Workspace preview
            </span>
            <span className="text-[11px] font-semibold text-[#60a5fa]">
              {createdWorkspaceCode || previewCode}
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d63ed] text-sm font-bold text-white">
              {previewInitial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-white">
                {previewName}
              </p>
              <p className="truncate text-xs text-slate-400">
                Admin: {previewAdmin}
              </p>
            </div>
          </div>

          <div className="my-3.5 h-px w-full bg-white/10" />

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-slate-400">
              axiora.app/{previewSlug}
            </span>
            <span className="shrink-0 font-semibold text-slate-200">Owner</span>
          </div>
        </div>

        {/* What You Get */}
        <div className="mt-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-400">
            What you get
          </p>
          <ul className="mt-3.5 flex flex-col gap-3">
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Instant team invite code after creation</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Manager reports, tasks, tickets &amp; messaging</span>
            </li>
            <li className="flex items-center gap-2.5 text-[13px] text-slate-300">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#3b82f6]"
                aria-hidden="true"
              />
              <span>Role-based access controls &amp; encrypted data</span>
            </li>
          </ul>
        </div>

        <div className="mt-auto pt-8">
          <div className="flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>SOC 2 Type II · TLS 1.3</span>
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

            {createdWorkspaceCode ? (
              <div role="status">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eaf1ff] text-xs font-bold text-[#1d63ed]">
                    ✓
                  </span>
                  <h2 className="text-lg font-bold text-[#0f172a]">
                    Workspace created
                  </h2>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#64748b]">
                  Save this workspace code and share it with teammates so they
                  can request to join.
                </p>
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#dce1ec] bg-[#f8fafc] p-3.5">
                  <code className="min-w-0 flex-1 break-all text-base font-bold tracking-wide text-[#0f172a]">
                    {createdWorkspaceCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="shrink-0 rounded-lg border border-[#3b82f6] bg-white px-3.5 py-2 text-sm font-semibold text-[#1d63ed] transition-colors hover:bg-[#eff6ff]"
                  >
                    Copy code
                  </button>
                </div>
                {copyMessage && (
                  <p className="mt-2 text-xs text-[#64748b]" aria-live="polite">
                    {copyMessage}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() =>
                    navigate("/admin/dashboard", { replace: true })
                  }
                  className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1d63ed] text-sm font-semibold text-white transition-colors hover:bg-[#1654d1]"
                >
                  <span>Continue to workspace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {/* Section 1: Company details */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                        1
                      </span>
                      <h2 className="text-[15px] font-bold text-[#0f172a]">
                        Company details
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-[#64748b]">
                      Required
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="companyName"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Company name
                      </label>
                      <input
                        id="companyName"
                        name="companyName"
                        value={form.companyName}
                        onChange={handleChange}
                        className={inputClass("companyName")}
                        placeholder="e.g. Acme Inc."
                        autoComplete="organization"
                        disabled={loading}
                        aria-invalid={Boolean(errors.companyName)}
                        aria-describedby={
                          errors.companyName ? "companyName-error" : undefined
                        }
                      />
                      {errors.companyName && (
                        <p
                          id="companyName-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.companyName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="companyEmail"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Company email
                      </label>
                      <input
                        id="companyEmail"
                        name="companyEmail"
                        type="email"
                        value={form.companyEmail}
                        onChange={handleChange}
                        className={inputClass("companyEmail")}
                        placeholder="hello@company.com"
                        autoComplete="organization"
                        disabled={loading}
                        aria-invalid={Boolean(errors.companyEmail)}
                        aria-describedby={
                          errors.companyEmail ? "companyEmail-error" : undefined
                        }
                      />
                      {errors.companyEmail && (
                        <p
                          id="companyEmail-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.companyEmail}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs text-[#64748b]">
                    We’ll generate a unique workspace code for your team after
                    setup.
                  </p>
                </div>

                <div className="my-6 h-px w-full bg-[#eef2f6]" />

                {/* Section 2: Your admin account */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                        2
                      </span>
                      <h2 className="text-[15px] font-bold text-[#0f172a]">
                        Your admin account
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-[#64748b]">
                      Workspace owner
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="adminName"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Full name
                      </label>
                      <input
                        id="adminName"
                        name="username"
                        value={form.username}
                        onChange={handleChange}
                        className={inputClass("username")}
                        placeholder="Your full name"
                        autoComplete="name"
                        disabled={loading}
                        aria-invalid={Boolean(errors.username)}
                        aria-describedby={
                          errors.username ? "adminName-error" : undefined
                        }
                      />
                      {errors.username && (
                        <p
                          id="adminName-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.username}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="adminEmail"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Admin email
                      </label>
                      <input
                        id="adminEmail"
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
                          errors.email ? "adminEmail-error" : undefined
                        }
                      />
                      {errors.email && (
                        <p
                          id="adminEmail-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="my-6 h-px w-full bg-[#eef2f6]" />

                {/* Section 3: Contact & address */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                      3
                    </span>
                    <h3 className="text-[15px] font-bold text-[#0f172a]">
                      Contact &amp; address
                    </h3>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="adminPhone"
                          className="text-[13px] font-semibold text-[#334155]"
                        >
                          Phone number
                        </label>
                        <input
                          id="adminPhone"
                          name="phone"
                          type="tel"
                          value={form.phone}
                          onChange={handleChange}
                          className={inputClass("phone")}
                          placeholder="+1 (555) 000-0000"
                          autoComplete="tel"
                          disabled={loading}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={
                            errors.phone ? "adminPhone-error" : undefined
                          }
                        />
                        {errors.phone && (
                          <p
                            id="adminPhone-error"
                            className="mt-1 text-xs text-red-600"
                          >
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="adminAddress"
                          className="text-[13px] font-semibold text-[#334155]"
                        >
                          Street address
                        </label>
                        <input
                          id="adminAddress"
                          name="address"
                          value={form.address}
                          onChange={handleChange}
                          className={inputClass("address")}
                          placeholder="Street address"
                          autoComplete="street-address"
                          disabled={loading}
                          aria-invalid={Boolean(errors.address)}
                          aria-describedby={
                            errors.address ? "adminAddress-error" : undefined
                          }
                        />
                        {errors.address && (
                          <p
                            id="adminAddress-error"
                            className="mt-1 text-xs text-red-600"
                          >
                            {errors.address}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {[
                        ["city", "City", "address-level2"],
                        ["state", "State", "address-level1"],
                        ["country", "Country", "country-name"],
                      ].map(([field, label, autoComplete]) => (
                        <div key={field}>
                          <label
                            htmlFor={`admin-${field}`}
                            className="text-[13px] font-semibold text-[#334155]"
                          >
                            {label}
                          </label>
                          <input
                            id={`admin-${field}`}
                            name={field}
                            value={form[field]}
                            onChange={handleChange}
                            className={inputClass(field)}
                            placeholder={label}
                            autoComplete={autoComplete}
                            disabled={loading}
                            aria-invalid={Boolean(errors[field])}
                            aria-describedby={
                              errors[field] ? `admin-${field}-error` : undefined
                            }
                          />
                          {errors[field] && (
                            <p
                              id={`admin-${field}-error`}
                              className="mt-1 text-xs text-red-600"
                            >
                              {errors[field]}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="my-6 h-px w-full bg-[#eef2f6]" />

                {/* Section 4: Password */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#eef3ff] text-xs font-bold text-[#1d63ed]">
                        4
                      </span>
                      <h3 className="text-[15px] font-bold text-[#0f172a]">
                        Password
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-[#64748b]">
                      Min 8 chars
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="companyPassword"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="companyPassword"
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
                              ? "companyPassword-error"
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
                      {errors.password && (
                        <p
                          id="companyPassword-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="text-[13px] font-semibold text-[#334155]"
                      >
                        Confirm password
                      </label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={handleChange}
                          className={`${inputClass("confirmPassword")} pr-14`}
                          placeholder="Repeat password"
                          autoComplete="new-password"
                          disabled={loading}
                          aria-invalid={Boolean(errors.confirmPassword)}
                          aria-describedby={
                            errors.confirmPassword
                              ? "confirmPassword-error"
                              : undefined
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((visible) => !visible)
                          }
                          className="absolute inset-y-0 right-3 my-auto h-fit text-xs font-semibold text-[#1d63ed] hover:text-[#1654d1]"
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          aria-pressed={showConfirmPassword}
                        >
                          {showConfirmPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p
                          id="confirmPassword-error"
                          className="mt-1 text-xs text-red-600"
                        >
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Password strength bar */}
                  <div className="mt-3 grid grid-cols-4 gap-2" aria-hidden="true">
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
                  <p id="password-hint" className="mt-2 text-xs text-[#64748b]">
                    At least 8 characters, including a number and a symbol.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#1d63ed] text-sm font-semibold text-white transition-colors hover:bg-[#1654d1] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {loading ? "Creating workspace…" : "Create workspace"}
                  </span>
                  {!loading && (
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-[#64748b]">
                  You can invite your team once your workspace is ready.
                </p>
              </form>
            )}
          </section>
        </div>

        <p className="mx-auto w-full max-w-[680px] text-center text-[13px] text-[#64748b]">
          Joining a team instead?{" "}
          <Link
            to="/register/join"
            className="font-semibold text-[#1d63ed] hover:underline"
          >
            Join a workspace
          </Link>
        </p>
      </main>
    </div>
  );
}