// Small fetch wrapper used by all pages.
// Base URL comes from .env (VITE_API_URL); every path is under /api/v1.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiFetch(path, { method = "GET", token, body } = {}) {
  const res = await fetch(`${BASE_URL}/api/v1${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* response had no JSON body */
  }

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status; // lets callers check for 401
    throw err;
  }
  return data;
}
