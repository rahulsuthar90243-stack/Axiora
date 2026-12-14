import { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 4;
const AVATAR_STYLES = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-teal-100 text-teal-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

function initials(name) {
  return String(name || "Team member")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function getAvatarStyle(name) {
  const hash = Array.from(String(name || "")).reduce(
    (value, character) => value + character.charCodeAt(0),
    0,
  );
  return AVATAR_STYLES[hash % AVATAR_STYLES.length];
}

function MemberAvatar({ member }) {
  return (
    <span
      className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${getAvatarStyle(member.name)}`}
      aria-hidden="true"
    >
      {initials(member.name)}
    </span>
  );
}

function MemberTasks({ member }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-semibold text-slate-800">{member.openTasks}</span>
      <span className="text-xs text-slate-400">open</span>
    </span>
  );
}

export default function TeamDirectory({
  members,
  view,
  selectedIds,
  onToggleMember,
  onViewTasks,
}) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(members.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleMembers = useMemo(
    () => members.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [members, currentPage],
  );
  const visibleIds = visibleMembers.map((member) => member.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  function toggleVisibleMembers() {
    visibleIds.forEach((id) => onToggleMember(id, !allVisibleSelected));
  }

  const firstItem = members.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const lastItem = Math.min(currentPage * PAGE_SIZE, members.length);

  return (
    <section className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Team directory</h2>
          <p className="mt-1 text-xs text-slate-500">
            People in your manager workspace
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
      </header>

      {members.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No team members found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Members assigned to your projects will appear here.
          </p>
        </div>
      ) : view === "table" ? (
        <div className="flex-1 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-slate-50 text-[10px] font-medium uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleVisibleMembers}
                    aria-label="Select all members on this page"
                    className="size-3.5 rounded border-slate-300 accent-blue-600"
                  />
                </th>
                <th scope="col" className="px-2 py-3">Member</th>
                <th scope="col" className="px-3 py-3">Role</th>
                <th scope="col" className="px-3 py-3">Open tasks</th>
                <th scope="col" className="px-3 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleMembers.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(member.id)}
                      onChange={(event) =>
                        onToggleMember(member.id, event.target.checked)
                      }
                      aria-label={`Select ${member.name}`}
                      className="size-3.5 rounded border-slate-300 accent-blue-600"
                    />
                  </td>
                  <td className="px-2 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <MemberAvatar member={member} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-800">
                          {member.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-400">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-xs text-slate-500">
                    {member.role}
                  </td>
                  <td className="px-3 py-4 text-xs">
                    <MemberTasks member={member} />
                  </td>
                  <td className="px-3 py-4">
                    <button
                      type="button"
                      onClick={() => onViewTasks(member)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 cursor-pointer"
                    >
                      View tasks
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid flex-1 content-start gap-3 p-4 sm:grid-cols-2">
          {visibleMembers.map((member) => (
            <article
              key={member.id}
              className="rounded-lg border border-slate-200 p-4"
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedIds.has(member.id)}
                  onChange={(event) =>
                    onToggleMember(member.id, event.target.checked)
                  }
                  aria-label={`Select ${member.name}`}
                  className="mt-2 size-3.5 rounded border-slate-300 accent-blue-600"
                />
                <MemberAvatar member={member} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-800">
                    {member.name}
                  </p>
                  <p className="truncate text-[11px] text-slate-400">
                    {member.email}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">{member.role}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <MemberTasks member={member} />
                <button
                  type="button"
                  onClick={() => onViewTasks(member)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  View tasks
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <footer className="mt-auto flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {firstItem}–{lastItem} of {members.length} members
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            disabled={currentPage <= 1}
            aria-label="Previous page"
            className="flex size-7 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-16 text-center">
            Page {currentPage} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            disabled={currentPage >= pageCount}
            aria-label="Next page"
            className="flex size-7 items-center justify-center rounded border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </section>
  );
}
