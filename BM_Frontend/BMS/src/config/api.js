export const API_ORIGIN = (import.meta.env.REACT_APP_API_BASE_URL || "")
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export const API_BASE_URL = `${API_ORIGIN}/api`;
