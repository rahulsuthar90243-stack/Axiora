const API_BASE_URL = import.meta.env.REACT_APP_API_BASE_URL || "";

async function ticketRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Ticket request failed.");
  }

  return result;
}

export async function getTickets() {
  const result = await ticketRequest("/tickets");
  return result.tickets;
}

export async function createTicket(projectId, ticket) {
  const result = await ticketRequest(
    `/ticket/${encodeURIComponent(projectId)}`,
    {
      method: "POST",
      body: JSON.stringify(ticket),
    },
  );
  return result.ticket;
}

export async function deleteTicket(ticketId){
  const result = await ticketRequest(
    `/delete/ticket/${encodeURIComponent(ticketId)}`,
    {
      method: "POST",
    },
  );
  return result;
}

export async function updateTicket(ticketId, updates) {
  const result = await ticketRequest(
    `/update/ticket/${encodeURIComponent(ticketId)}`,
    {
      method: "POST",
      body: JSON.stringify(updates),
    },
  );
  return result.ticket;
}
