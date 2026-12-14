import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  LogIn,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import logo from "../../assets/AXIORA.png";

export default function Register() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fc] text-[#0f172a]">
      {/* Top Navigation Bar */}
      <header className="w-full border-b border-[#e6e9f0] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src={logo}
              alt="AXIORA logo"
              className="h-9 w-9 rounded-lg object-cover"
            />
            <span className="text-[17px] font-bold tracking-[0.02em] text-[#0f172a]">
              AXIORA
            </span>
            <span className="hidden text-[13.5px] font-normal text-[#64748b] sm:inline">
              WorkOS Platform
            </span>
          </Link>

          <div className="flex items-center gap-3.5">
            <span className="hidden text-[14px] text-[#64748b] sm:inline">
              Already have an account?
            </span>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d5dbe7] bg-white px-4 py-2 text-[14px] font-semibold text-[#1d63ed] transition-colors hover:border-[#bfd1fb] hover:bg-[#f1f5ff]"
            >
              <span>Log in</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center px-5 py-14 sm:px-8">
        <div className="flex w-full max-w-[1000px] flex-col items-center">
          <span className="inline-flex items-center rounded-full border border-[#dbe6fe] bg-[#eef3ff] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.09em] text-[#1d63ed]">
            Get started
          </span>

          <h1 className="mt-5 text-center text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#0f172a] sm:text-[40px]">
            Your team starts here
          </h1>
          <p className="mt-3 text-center text-[16px] text-[#64748b]">
            Choose how you’d like to use your AXIORA workspace.
          </p>

          <div className="mt-11 grid w-full grid-cols-1 gap-8 md:grid-cols-2">
            {/* Create Company Workspace Card */}
            <section className="flex flex-col rounded-2xl border border-[#e4e8f0] bg-white p-8 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-[#d4dce9] hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)] sm:p-9">
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf1ff] text-[#1d63ed]">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#1d63ed]">
                  For company owners
                </span>
              </div>

              <h2 className="mt-6 text-[22px] font-bold leading-snug tracking-[-0.015em] text-[#0f172a]">
                Create a Company Workspace
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[#64748b]">
                Create a dedicated workspace for your company and set up your
                admin account in under two minutes.
              </p>

              <div className="my-6 h-px w-full bg-[#eef2f6]" />

              <ul className="flex flex-col gap-3.5">
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#1d63ed]"
                    aria-hidden="true"
                  />
                  <span>Manager dashboard, reports &amp; workload analytics</span>
                </li>
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#1d63ed]"
                    aria-hidden="true"
                  />
                  <span>Invite team members &amp; manage role permissions</span>
                </li>
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#1d63ed]"
                    aria-hidden="true"
                  />
                  <span>Centralized projects, tasks, tickets &amp; messaging</span>
                </li>
              </ul>

              <div className="mt-auto pt-7">
                <Link
                  to="/register/company"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#1d63ed] text-[15px] font-semibold text-white transition-colors hover:bg-[#1654d1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d63ed]"
                >
                  <span>Create workspace</span>
                  <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
                <p className="mt-3.5 text-center text-[13px] text-[#64748b]">
                  Invite your team after setup.
                </p>
              </div>
            </section>

            {/* Join Existing Workspace Card */}
            <section className="flex flex-col rounded-2xl border border-[#e4e8f0] bg-white p-8 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-[#d4dce9] hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)] sm:p-9">
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f1f5f9] text-[#475569]">
                  <UserPlus className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#475569]">
                  For team members
                </span>
              </div>

              <h2 className="mt-6 text-[22px] font-bold leading-snug tracking-[-0.015em] text-[#0f172a]">
                Join an Existing Workspace
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.6] text-[#64748b]">
                Join your company’s active AXIORA workspace using an invite link
                or workspace code from your admin.
              </p>

              <div className="my-6 h-px w-full bg-[#eef2f6]" />

              <ul className="flex flex-col gap-3.5">
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <span>Instant access to your assigned tasks &amp; tickets</span>
                </li>
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <span>Real-time team messaging &amp; file collaboration</span>
                </li>
                <li className="flex items-center gap-3 text-[14.5px] text-[#334155]">
                  <CheckCircle2
                    className="h-[18px] w-[18px] shrink-0 text-[#64748b]"
                    aria-hidden="true"
                  />
                  <span>Personal schedule, time logs &amp; sprint updates</span>
                </li>
              </ul>

              <div className="mt-auto pt-7">
                <Link
                  to="/register/join"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-[#3b82f6] bg-white text-[15px] font-semibold text-[#1d63ed] transition-colors hover:bg-[#eff6ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d63ed]"
                >
                  <span>Join workspace</span>
                  <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
                <p className="mt-3.5 text-center text-[13px] text-[#64748b]">
                  Ask your admin if you need an invite.
                </p>
              </div>
            </section>
          </div>

          {/* Below-card login & invite hint */}
          <div className="mt-10 text-center">
            <p className="text-[15px] text-[#475569]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#1d63ed] hover:underline"
              >
                Log in
              </Link>
            </p>
            <p className="mt-2 text-[13px] text-[#64748b]">
              Have an invite link? Open it to join your team directly.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#e6e9f0] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 px-6 py-4 text-center text-[13px] text-[#64748b] sm:flex-row sm:px-8 sm:text-left">
          <p>© {new Date().getFullYear()} AXIORA WorkOS Platform</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck
              className="h-4 w-4 text-[#1d63ed]"
              aria-hidden="true"
            />
            <span>Role-based access &amp; SSO ready</span>
          </p>
        </div>
      </footer>
    </div>
  );
}