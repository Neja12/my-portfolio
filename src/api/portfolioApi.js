const TOKEN_STORAGE_KEY = "portfolio-admin-token";
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export function getStoredAdminToken() {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredAdminToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest(url, options = {}) {
  const { token, headers, body, ...rest } = options;
  const response = await fetch(`${API_BASE}${url}`, {
    ...rest,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function fetchHealth() {
  return apiRequest("/api/health");
}

export function fetchPortfolio() {
  return apiRequest("/api/portfolio");
}

export function submitContactMessage(payload) {
  return apiRequest("/api/contact", { method: "POST", body: payload });
}

export function adminLogin(password) {
  return apiRequest("/api/admin/login", {
    method: "POST",
    body: { password },
  });
}

export function verifyAdminSession(token) {
  return apiRequest("/api/admin/verify", { token });
}

export function updateProfile(token, payload) {
  return apiRequest("/api/admin/profile", {
    method: "PUT",
    token,
    body: payload,
  });
}

export function createProject(token, payload) {
  return apiRequest("/api/admin/projects", {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateProject(token, id, payload) {
  return apiRequest(`/api/admin/projects/${id}`, {
    method: "PUT",
    token,
    body: payload,
  });
}

export function deleteProject(token, id) {
  return apiRequest(`/api/admin/projects/${id}`, {
    method: "DELETE",
    token,
  });
}

export function createSkillCategory(token, payload) {
  return apiRequest("/api/admin/skills", {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateSkillCategory(token, id, payload) {
  return apiRequest(`/api/admin/skills/${id}`, {
    method: "PUT",
    token,
    body: payload,
  });
}

export function deleteSkillCategory(token, id) {
  return apiRequest(`/api/admin/skills/${id}`, {
    method: "DELETE",
    token,
  });
}

export function fetchMessages(token) {
  return apiRequest("/api/admin/messages", { token });
}

export function toggleMessageRead(token, id, isRead) {
  return apiRequest(`/api/admin/messages/${id}/read`, {
    method: "PATCH",
    token,
    body: { isRead },
  });
}

export function deleteMessage(token, id) {
  return apiRequest(`/api/admin/messages/${id}`, {
    method: "DELETE",
    token,
  });
}
