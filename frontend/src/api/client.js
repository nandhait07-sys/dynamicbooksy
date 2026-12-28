const API_BASE = String(import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");

export function getToken() {
  return localStorage.getItem("access_token");
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(payload) {
  if (payload.access) localStorage.setItem("access_token", payload.access);
  if (payload.refresh) localStorage.setItem("refresh_token", payload.refresh);
  if (payload.user) localStorage.setItem("user", JSON.stringify(payload.user));
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh || !API_BASE) return null;

  const response = await fetch(`${API_BASE}/api/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access) return null;
  localStorage.setItem("access_token", data.access);
  return data.access;
}

export function clearAuthSession() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
}

export async function apiRequest(path, options = {}) {
  if (!API_BASE) {
    throw new Error("VITE_API_BASE_URL is not configured.");
  }

  const { _retry, ...requestOptions } = options;
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...requestOptions,
    headers,
  });

  if (response.status === 401 && !_retry && !path.includes("/api/token/refresh/")) {
    const access = await refreshAccessToken();
    if (access) {
      return apiRequest(path, {
        ...options,
        _retry: true,
        headers: { ...(options.headers || {}), Authorization: `Bearer ${access}` },
      });
    }
    clearAuthSession();
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || "Request failed. Please try again.");
  }
  return data;
}

