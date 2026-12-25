import { API_BASE_URL } from "../config/api.js";

// Common fetch helper function jo cookies (credentials) aur errors handle karega
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(result.message || "API request failed");
    }

    return result.data ?? result;
  } catch (error) {
    console.error("API request error:", error);
    throw error;
  }
}


async function getAIChatHistory() {
  return apiRequest("/ai-chat/history");
}

async function deleteChatHistory(chatId) {
  if (!chatId) {
    throw new Error("A conversation ID is required.");
  }

  return apiRequest(`/delete-chat/${encodeURIComponent(chatId)}`, {
    method: "POST",
  });
}

export {getAIChatHistory, deleteChatHistory}