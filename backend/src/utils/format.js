// Small helpers for CSV downloads and HTML receipts.

// Makes one value safe to put in a CSV cell.
export function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  let text = String(value);

  // Spreadsheet formula injection guard: a text cell starting with = + - @
  // could run as a formula when opened in Excel, so prefix it with '
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) {
    text = "'" + text;
  }

  // Wrap in quotes if the text contains a comma, quote or line break
  if (/[",\n\r]/.test(text)) {
    text = `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

// rows    : array of objects
// columns : [{ header: "Date", value: (row) => row.service_date }, ...]
export function toCsv(rows, columns) {
  const header = columns.map((c) => escapeCsvCell(c.header)).join(",");
  const lines = rows.map((row) =>
    columns.map((c) => escapeCsvCell(c.value(row))).join(","),
  );
  return [header, ...lines].join("\r\n");
}

// Escapes text before placing it inside generated HTML (receipts),
// so a malicious description cannot inject a <script> tag.
export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Today as "YYYY-MM-DD" (used in generated file names)
export function today() {
  return new Date().toISOString().slice(0, 10);
}
