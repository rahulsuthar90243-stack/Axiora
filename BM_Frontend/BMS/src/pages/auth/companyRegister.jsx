import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/AXIORA.png";
import { useAuth } from "../../context/AuthContext";

const PASSWORD_REQUIREMENTS =
  /^(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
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
          Create your company workspace
        </h1>
        <p className="mt-2 text-center text-sm text-[#77758a]">
          Set up your company and create your admin account.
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

          {createdWorkspaceCode ? (
            <div role="status">
              <h2 className="text-lg font-semibold">Workspace created</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#77758a]">
                Save this workspace code and share it with teammates so they can
                request to join.
              </p>
              <div className="mt-5 flex items-center gap-3 rounded-lg border border-[#e8e6ef] bg-[#faf9fc] p-3">
                <code className="min-w-0 flex-1 break-all text-base font-semibold tracking-wide text-[#29263d]">
                  {createdWorkspaceCode}
                </code>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="shrink-0 rounded-md border border-violet-200 px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50"
                >
                  Copy code
                </button>
              </div>
              {copyMessage && (
                <p className="mt-2 text-xs text-[#77758a]" aria-live="polite">
                  {copyMessage}
                </p>
              )}
              <button
                type="button"
                onClick={() => navigate("/admin/dashboard", { replace: true })}
                className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-violet-600 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
              >
                Continue to workspace
              </button>
            </div>
          ) : (
          <form onSubmit={handleSubmit} noValidate>
            <h2 className="text-base font-semibold">Company details</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="companyName"
                  className="text-sm font-medium text-[#38354b]"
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
                  <p id="companyName-error" className="mt-1 text-xs text-red-600">
                    {errors.companyName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="companyEmail"
                  className="text-sm font-medium text-[#38354b]"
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
                  <p id="companyEmail-error" className="mt-1 text-xs text-red-600">
                    {errors.companyEmail}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-3 text-xs text-[#858397]">
              We’ll create a workspace code for your team after setup.
            </p>

            <div className="my-6 border-t border-[#eeedf3]" />
            <h2 className="text-base font-semibold">Your admin account</h2>
            <p className="mt-1 text-xs text-[#858397]">
              You’ll manage this workspace and invite your team.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="adminName"
                  className="text-sm font-medium text-[#38354b]"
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
                  aria-describedby={errors.username ? "adminName-error" : undefined}
                />
                {errors.username && (
                  <p id="adminName-error" className="mt-1 text-xs text-red-600">
                    {errors.username}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="adminEmail"
                  className="text-sm font-medium text-[#38354b]"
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
                  aria-describedby={errors.email ? "adminEmail-error" : undefined}
                />
                {errors.email && (
                  <p id="adminEmail-error" className="mt-1 text-xs text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="my-6 border-t border-[#eeedf3]" />
            <h3 className="text-base font-semibold">Personal information</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="adminPhone"
                  className="text-sm font-medium text-[#38354b]"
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
                  placeholder="Your phone number"
                  autoComplete="tel"
                  disabled={loading}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "adminPhone-error" : undefined}
                />
                {errors.phone && (
                  <p id="adminPhone-error" className="mt-1 text-xs text-red-600">
                    {errors.phone}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="adminAddress"
                  className="text-sm font-medium text-[#38354b]"
                >
                  Address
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
                  <p id="adminAddress-error" className="mt-1 text-xs text-red-600">
                    {errors.address}
                  </p>
                )}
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
                      className="text-sm font-medium text-[#38354b]"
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

            <div className="my-6 border-t border-[#eeedf3]" />
            <h3 className="text-base font-semibold">Password</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="companyPassword"
                  className="text-sm font-medium text-[#38354b]"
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
                      errors.password ? "companyPassword-error" : "password-hint"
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
                  <p id="companyPassword-error" className="mt-1 text-xs text-red-600">
                    {errors.password}
                  </p>
                ) : (
                  <p id="password-hint" className="mt-1 text-xs text-[#858397]">
                    At least 8 characters, including a number and a symbol.
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium text-[#38354b]"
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
                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-3 my-auto h-fit text-xs font-medium text-violet-600"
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

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-violet-600 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating workspace…" : "Create workspace"}
            </button>
            <p className="mt-3 text-center text-xs text-[#858397]">
              You can invite your team once your workspace is ready.
            </p>
          </form>
          )}
        </section>

        <p className="mt-5 text-center text-sm text-[#77758a]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-violet-600 hover:underline">
            Log in
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-[#858397]">
          Joining a team instead?{" "}
          <Link
            to="/register/join"
            className="font-medium text-violet-600 hover:underline"
          >
            Join a workspace
          </Link>
        </p>
      </div>
    </main>
  );
}
