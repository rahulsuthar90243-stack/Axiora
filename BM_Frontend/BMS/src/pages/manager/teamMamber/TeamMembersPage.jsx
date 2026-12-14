import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageWrapper from "../../../components/PageWrapper.jsx";
import {
  getCompanyEmployees,
  getProjects,
  getTickets,
} from "../../../services/adminService.js";
import TeamMembersHeader from "../teamMamber/headerCard.jsx"
import TeamActions from "./TeamActions.jsx";
import TeamDirectory from "./TeamDirectory.jsx";
import TeamMembersToolbar from "./TeamMembersToolbar.jsx";
import WorkloadSnapshot from "./WorkloadSnapshot.jsx";

function getId(value) {
  if (!value) return "";
  return typeof value === "string" ? value : String(value._id || value.id || "");
}

function getDisplayName(person) {
  if (typeof person === "string") return person;
  return person?.username || person?.name || person?.email || "Team member";
}

function getDisplayRole(person) {
  return person?.jobTitle || person?.position || person?.title || "Employee";
}

function getList(result, label, errors) {
  if (result.status === "rejected") {
    errors.push(`${label}: ${result.reason?.message || "Unable to load data."}`);
    return [];
  }
  if (!Array.isArray(result.value)) {
    errors.push(`${label}: The server returned an invalid list.`);
    return [];
  }
  return result.value;
}

function isOpenTicket(ticket) {
  return !["resolved", "closed"].includes(
    String(ticket.status || "").toLowerCase(),
  );
}

export default function TeamMembersPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [openTasks, setOpenTasks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("members");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [sort, setSort] = useState("name-asc");
  const [view, setView] = useState("table");
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  useEffect(() => {
    let active = true;

    async function loadTeamData() {
      const results = await Promise.allSettled([
        getProjects(),
        getCompanyEmployees(),
        getTickets(),
      ]);
      
      const errors = [];
      const projects = getList(results[0], "Projects", errors);
      const employees = getList(results[1], "Employees", errors);
      const tickets = getList(results[2], "Tasks", errors);

      const projectIds = new Set(
        projects.map((project) => getId(project)).filter(Boolean),
      );
      const memberIds = new Set();
      const peopleById = new Map();
      const addPerson = (person) => {
        if (!person || typeof person !== "object") return;
        const id = getId(person);
        if (!id || (person.role && person.role !== "employee")) return;
        peopleById.set(id, {
          id,
          name: getDisplayName(person),
          email: person.email || "",
          role: getDisplayRole(person),
          openTasks: 0,
        });
      };

      employees.forEach(addPerson);
      projects.forEach((project) => {
        (project.members || []).forEach((person) => {
          const id = getId(person);
          if (id) memberIds.add(id);
          addPerson(person);
        });
      });

      const teamTickets = tickets.filter((ticket) =>
        projectIds.has(getId(ticket.project)),
      );
      const taskCounts = new Map();
      teamTickets.forEach((ticket) => {
        if (!isOpenTicket(ticket)) return;
        const assignee = ticket.assignedTo;
        const assigneeId = getId(assignee);
        if (!assigneeId) return;
        memberIds.add(assigneeId);
        addPerson(assignee);
        taskCounts.set(assigneeId, (taskCounts.get(assigneeId) || 0) + 1);
      });

      const teamMembers = [...memberIds]
        .map((id) => {
          const person = peopleById.get(id);
          return person
            ? { ...person, openTasks: taskCounts.get(id) || 0 }
            : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.name.localeCompare(b.name));

      if (!active) return;
      setMembers(teamMembers);
      setOpenTasks(teamMembers.reduce((total, member) => total + member.openTasks, 0));
      setError(errors.join(" "));
      setLoading(false);
    }

    loadTeamData();
    return () => {
      active = false;
    };
  }, []);

  const roles = useMemo(
    () => [...new Set(members.map((member) => member.role))].sort(),
    [members],
  );
  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = members.filter((member) => {
      const matchesSearch =
        !query ||
        `${member.name} ${member.email} ${member.role}`
          .toLowerCase()
          .includes(query);
      return matchesSearch && (role === "all" || member.role === role);
    });

    return filtered.sort((a, b) => {
      if (sort === "name-desc") return b.name.localeCompare(a.name);
      if (sort === "tasks-desc") return b.openTasks - a.openTasks || a.name.localeCompare(b.name);
      if (sort === "tasks-asc") return a.openTasks - b.openTasks || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
  }, [members, role, search, sort]);

  function toggleMember(id, checked) {
    setSelectedIds((current) => {
      const updated = new Set(current);
      if (checked) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }

  return (
    <PageWrapper className="p-0! bg-transparent! gap-5!">
      <TeamMembersHeader
        memberCount={members.length}
        openTasks={openTasks}
        loading={loading}
        onInvite={() => setActiveTab("invitations")}
      />

      {error && (
        <p
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("members")}
            aria-current={activeTab === "members" ? "page" : undefined}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "members"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            }`}
          >
            Members
            <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
              {loading ? "—" : members.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("invitations")}
            aria-current={activeTab === "invitations" ? "page" : undefined}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === "invitations"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            }`}
          >
            Invitations
          </button>
        </div>

        {activeTab === "members" && (
          <TeamMembersToolbar
            search={search}
            onSearchChange={setSearch}
            role={role}
            onRoleChange={setRole}
            roles={roles}
            sort={sort}
            onSortChange={setSort}
            view={view}
            onViewChange={setView}
          />
        )}
      </div>

      {activeTab === "invitations" ? (
        <section className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Invitations</h2>
          <p className="mt-1.5 text-xs text-slate-500">
            Pending team invitations will appear here.
          </p>
        </section>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-5">
          <div className="min-w-0 flex flex-col lg:col-span-3">
            {loading ? (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500 shadow-sm">
                Loading team members...
              </div>
            ) : (
              <TeamDirectory
                members={filteredMembers}
                view={view}
                selectedIds={selectedIds}
                onToggleMember={toggleMember}
                onViewTasks={() => navigate("/manager/tasks")}
              />
            )}
            <p className="mt-2.5 flex items-center gap-2 px-1 text-[11px] text-slate-400">
              <span className="size-1.5 rounded-full bg-blue-400" aria-hidden="true" />
              {selectedIds.size
                ? `${selectedIds.size} member${selectedIds.size === 1 ? "" : "s"} selected`
                : "Select members to assign tasks or send a message."}
            </p>
          </div>

          <aside className="flex flex-col gap-4 sm:gap-6 lg:col-span-2">
            <WorkloadSnapshot members={members} openTasks={openTasks} />
            <TeamActions
              onAssignTasks={() => navigate("/manager/tasks")}
              onMessageTeam={() => navigate("/manager/messages")}
            />
          </aside>
        </div>
      )}
    </PageWrapper>
  );
}
