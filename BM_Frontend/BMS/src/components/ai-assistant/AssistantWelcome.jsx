import { Sparkles } from "lucide-react";

export default function AssistantWelcome() {
  return (
    <div className="pb-5">
      <div className="relative mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
        <Sparkles className="h-6 w-6" aria-hidden="true" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-400" />
      </div>
      {/* <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-violet-600">
        A little AI. A lot of possibility.
      </p> */}
      <h3 className="mt-2 text-xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-2xl">
        Hi there, how can
        <br />
        I help you today?
      </h3>
      <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
        Your workspace, connected. Ask a question or pick a place to start.
      </p>
    </div>
  );
}
