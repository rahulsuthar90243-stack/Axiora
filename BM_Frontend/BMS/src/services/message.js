import { getAllUser, getProjects } from "./adminService";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

function getId(value) {
  if (!value) return "";
  return String(value._id ?? value.id ?? value);
}

async function getPeopleForRole(role) {
  if (role === "admin") {
    const users = await getAllUser();
    return users.filter((person) => ["manager", "employee"].includes(person.role));
  }

  if (role === "manager" || role === "employee") {
    const [users, projects] = await Promise.all([getAllUser(), getProjects()]);
    const admins = users.filter((person) => person.role === "admin");
    const assignedContacts =
      role === "manager"
        ? projects.flatMap((project) =>
            (project.members ?? []).filter((person) => person.role === "employee"),
          )
        : [
            ...users.filter((person) => person.role === "employee"),
            ...projects
              .map((project) => project.manager)
              .filter((manager) => manager?.role === "manager"),
          ];

    return [...admins, ...assignedContacts];
  }

  throw new Error("The current role does not have a messaging contact-list API.");
}

function uniquePeople(people) {
  const peopleById = new Map();
  people.forEach((person) => {
    const id = getId(person);
    if (id) peopleById.set(id, person);
  });
  return [...peopleById.values()];
}

export async function getMessageHistory(otherUserId, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/messages/${encodeURIComponent(otherUserId)}`,
    { credentials: "include", signal },
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || response.statusText || "Unable to load chat history.");
  }
  if (!Array.isArray(data)) {
    throw new Error("The chat-history API returned an invalid response.");
  }

  return data;
}

export async function getUnreadMessageCounts() {
  const response = await fetch(`${API_BASE_URL}/messages/unread-counts`, {
    credentials: "include",
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || response.statusText || "Unable to load unread message counts.");
  }
  if (!data.data || typeof data.data !== "object" || Array.isArray(data.data)) {
    throw new Error("The unread-message API returned an invalid response.");
  }

  return data.data;
}

export async function markMessageConversationRead(otherUserId, { signal } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/messages/${encodeURIComponent(otherUserId)}/read`,
    {
      method: "PATCH",
      credentials: "include",
      signal,
    },
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || response.statusText || "Unable to mark conversation as read.");
  }
}

export async function getMessageInbox(role, currentUserId) {
  const contacts = uniquePeople(await getPeopleForRole(role)).filter(
    (person) => getId(person) !== currentUserId,
  );
  const conversations = await Promise.all(
    contacts.map(async (person) => {
      const history = await getMessageHistory(getId(person));
      const latestMessage = history.reduce((latest, message) => {
        if (!latest) return message;
        return new Date(message.createdAt).getTime() >
          new Date(latest.createdAt).getTime()
          ? message
          : latest;
      }, null);
      const unreadCount = history.filter(
        (message) => getId(message.receiver) === currentUserId && !message.isRead,
      ).length;

      return { person, latestMessage, unreadCount };
    }),
  );

  return conversations.sort((first, second) => {
    const firstTime = first.latestMessage
      ? new Date(first.latestMessage.createdAt).getTime()
      : 0;
    const secondTime = second.latestMessage
      ? new Date(second.latestMessage.createdAt).getTime()
      : 0;
    return secondTime - firstTime ||
      first.person.username.localeCompare(second.person.username);
  });
}
