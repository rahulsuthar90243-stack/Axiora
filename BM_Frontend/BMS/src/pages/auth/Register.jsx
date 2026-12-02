import { Link } from "react-router-dom";
import logo from "../../assets/AXIORA.png";

export default function Register() {
  return (
    <main className="min-h-screen bg-[#f7f7fb] px-5 py-12 text-[#29263d] sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-[920px] flex-col items-center">
        <img
          src={logo}
          alt="Axiora"
          className="mb-6 h-14 w-14 rounded-lg object-cover"
        />
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-violet-600">
          Get started
        </p>
        <h1 className="text-center text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
          Your team starts here
        </h1>
        <p className="mt-3 text-center text-base text-[#77758a]">
          Choose how you’d like to use your workspace.
        </p>

        <div className="mt-12 grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          <section className="flex min-h-[300px] flex-col rounded-2xl border border-[#e7e5ef] bg-white p-7 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-violet-600">
              For company owners
            </p>
            <h2 className="mt-3 text-2xl font-semibold leading-[1.25] tracking-[-0.02em]">
              Create a Company
              <br className="hidden sm:block" /> Workspace
            </h2>
            <p className="mt-3 text-sm leading-[1.6] text-[#77758a]">
              Create a workspace for your company and set up your admin account.
            </p>
            <Link
              to="/register/company"
              className="mt-5 flex h-12 items-center justify-center rounded-lg bg-violet-600 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              Create workspace
            </Link>
            <p className="mt-3 text-center text-xs text-[#858397]">
              Invite your team after setup.
            </p>
          </section>

          <section className="flex min-h-[300px] flex-col rounded-2xl border border-[#e7e5ef] bg-white p-7 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-violet-600">
              For team members
            </p>
            <h2 className="mt-3 text-2xl font-semibold leading-[1.25] tracking-[-0.02em]">
              Join an Existing
              <br className="hidden sm:block" /> Workspace
            </h2>
            <p className="mt-3 text-sm leading-[1.6] text-[#77758a]">
              Join your company’s workspace with an invite link or workspace code.
            </p>
            <Link
              to="/register/join"
              className="mt-5 flex h-12 items-center justify-center rounded-lg border border-violet-500 text-sm font-semibold text-violet-600 transition-colors hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              Join workspace
            </Link>
            <p className="mt-3 text-center text-xs text-[#858397]">
              Ask your admin if you need an invite.
            </p>
          </section>
        </div>

        <p className="mt-8 text-center text-sm text-[#77758a]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-violet-600 hover:underline"
          >
            Log in
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-[#858397]">
          Have an invite link? Open it to join your team directly.
        </p>
      </div>
    </main>
  );
}

