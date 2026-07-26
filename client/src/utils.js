const LABEL_PALETTE = [
  { bg: "#e6f7ea", text: "#1e8e3e" },
  { bg: "#fbe7e7", text: "#d70015" },
  { bg: "#fdf1e3", text: "#b25000" },
  { bg: "#e6f0fb", text: "#0071e3" },
  { bg: "#f1e6fb", text: "#7d3ed6" },
  { bg: "#e6f9f7", text: "#0d9488" },
];

export function labelColor(label) {
  if (!label) return LABEL_PALETTE[0];
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) % LABEL_PALETTE.length;
  }
  return LABEL_PALETTE[Math.abs(hash)];
}

export function isOverdue(dueDate) {
  if (!dueDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dueDate < today;
}

export function formatDueDate(dueDate) {
  if (!dueDate) return "";
  const date = new Date(`${dueDate}T00:00:00`);
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
