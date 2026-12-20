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

// 9500 -> "9,500" (no currency, used in tables like the design)
export function formatNumber(value) {
  return (Number(value) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

// "2026-09-10" -> first day of that month etc.
export function startOfYearISO() {
  return `${new Date().getFullYear()}-01-01`;
}

// Is a reminder "overdue", "due_soon" (within 30 days / 1,000 km) or "upcoming"?
export function reminderStatus(r) {
  const today = todayISO();
  const dueDate = r.due_date ? String(r.due_date).slice(0, 10) : null;
  const kmLeft = r.due_mileage === null || r.due_mileage === undefined ? null : r.due_mileage - r.vehicle_mileage;

  if ((dueDate && dueDate < today) || (kmLeft !== null && kmLeft <= 0)) return "overdue";

  const daysLeft = dueDate
    ? (new Date(`${dueDate}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86_400_000
    : null;
  if ((daysLeft !== null && daysLeft <= 30) || (kmLeft !== null && kmLeft <= 1000)) return "due_soon";
  return "upcoming";
}

// Reminder "Due" column: a date, a mileage or both
export function describeDue(r) {
  const parts = [];
  if (r.due_date) parts.push(String(r.due_date).slice(0, 10));
  if (r.due_mileage !== null && r.due_mileage !== undefined) parts.push(`at ${formatNumber(r.due_mileage)} km`);
  return parts.join(" · ");
}
