import { Grid2x2, List, Search } from "lucide-react";

export default function TeamMembersToolbar({
  search,
  onSearchChange,
  role,
  onRoleChange,
  roles,
  sort,
  onSortChange,
  view,
  onViewChange,
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <label className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or role..."
          aria-label="Search team members"
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="team-member-role">
          Filter by role
        </label>
        <select
          id="team-member-role"
          value={role}
          onChange={(event) => onRoleChange(event.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        >
          <option value="all">All roles</option>
          {roles.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="team-member-sort">
          Sort team members
        </label>
        <select
          id="team-member-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        >
          <option value="name-asc">Name A–Z</option>
          <option value="name-desc">Name Z–A</option>
          <option value="tasks-desc">Tasks high–low</option>
          <option value="tasks-asc">Tasks low–high</option>
        </select>

        <div className="flex h-10 items-center rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => onViewChange("table")}
            aria-label="List view"
            aria-pressed={view === "table"}
            className={`flex size-8 items-center justify-center rounded-md ${
              view === "table"
                ? "bg-blue-50 text-blue-600"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <List className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onViewChange("grid")}
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={`flex size-8 items-center justify-center rounded-md ${
              view === "grid"
                ? "bg-blue-50 text-blue-600"
                : "text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Grid2x2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
