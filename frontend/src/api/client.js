// One place that talks to the backend. The JWT lives in an httpOnly cookie,
// so every request must be sent with credentials: "include".
export const BASE = import.meta.env.VITE_API_URL ?? "/api";

export async function api(path, { method = "GET", body } = {}) {
  const isFile = body instanceof FormData;
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      credentials: "include",
      headers: body && !isFile ? { "Content-Type": "application/json" } : undefined,
      body: isFile ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

// Builds "?a=1&b=2" and skips empty values
export function toQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) query.set(key, value);
  });
  const text = query.toString();
  return text ? `?${text}` : "";
}
