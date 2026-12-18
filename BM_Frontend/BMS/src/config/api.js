const configuredApiUrl = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  import.meta.env.REACT_APP_API_BASE_URL ||
  ""
).trim();

export const API_ORIGIN = configuredApiUrl
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "");

export const API_BASE_URL = `${API_ORIGIN}/api`;
