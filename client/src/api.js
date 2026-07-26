const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.errors?.join(" ") || data?.error || `Erreur API (${res.status})`;
    throw new Error(message);
  }
  return data;
}

export function getBoard() {
  return request("/api/board");
}

export function createColumn(name) {
  return request("/api/columns", { method: "POST", body: JSON.stringify({ name }) });
}

export function renameColumn(id, name) {
  return request(`/api/columns/${id}`, { method: "PUT", body: JSON.stringify({ name }) });
}

export function deleteColumn(id) {
  return request(`/api/columns/${id}`, { method: "DELETE" });
}

export function reorderColumns(orderedIds) {
  return request("/api/columns-order", { method: "PUT", body: JSON.stringify({ orderedIds }) });
}

export function createCard(payload) {
  return request("/api/cards", { method: "POST", body: JSON.stringify(payload) });
}

export function updateCard(id, payload) {
  return request(`/api/cards/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}

export function deleteCard(id) {
  return request(`/api/cards/${id}`, { method: "DELETE" });
}

export function moveCard(id, columnId, position) {
  return request(`/api/cards/${id}/move`, {
    method: "PUT",
    body: JSON.stringify({ columnId, position }),
  });
}
