import { NavLink } from "react-router-dom";

export const field = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";
export const card = "rounded-lg border border-slate-200 bg-white p-3";
export const gold = "rounded-lg bg-gold px-5 py-2 font-bold text-ink-deep";
export const money = (n) => Number(n ?? 0).toLocaleString("en-IN");
export const day = (d) => String(d ?? "").slice(0, 10);

export function Heading({ children }) {
  return <h2 className="mb-2 mt-4 font-display text-3xl font-bold text-ink-deep first:mt-0">{children}</h2>;
}

export function Shell({ error, children }) {
  return (
    <section className="min-h-[75vh] bg-paper px-4 py-4 sm:px-8 2xl:px-16">
      <nav className="mb-4 flex gap-2 print:hidden">
        {[["/garage/workshop", "Workshop"], ["/garage/billing", "Estimates & Receipts"]].map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `rounded-full border px-4 py-1.5 text-sm font-bold ${isActive ? "border-gold bg-gold" : "border-slate-200 bg-white"}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {children}
    </section>
  );
}

export function Table({ head, rows }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead><tr>{head.map((h, i) => <th key={i} className="px-3 py-2 text-xs text-slate-600">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map(([key, ...cells]) => (
            <tr key={key} className="border-t border-slate-200">
              {cells.map((c, i) => <td key={i} className="px-3 py-2">{c}</td>)}
            </tr>
          ))}
          {!rows.length && <tr><td colSpan={head.length} className="px-3 py-4 text-center text-slate-500">Nothing here yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
