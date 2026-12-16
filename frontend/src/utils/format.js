export const capitalize = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

// 12500 -> "Rs. 12,500"
export function formatMoney(value) {
  const number = Number(value) || 0;
  return `Rs. ${number.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

// Accepts "2026-12-15" or a full ISO timestamp
export function formatDate(value) {
  if (!value) return "-";
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  return `${date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })} at ${date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`;
}

// Today as YYYY-MM-DD in the user's own timezone (for <input type="date">)
export function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
