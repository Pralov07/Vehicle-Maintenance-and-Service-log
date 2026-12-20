import { NavLink } from "react-router-dom";

const TABS = [
  { label: "My Garage", to: "/owner/garage" },
  { label: "Service Log", to: "/owner/logs" },
  { label: "Export & Print", to: "/owner/export" },
];

// Pill tabs at the top of the owner dashboard
export default function OwnerTabs() {
  return (
    <nav className="flex flex-wrap gap-2 print:hidden" aria-label="Owner dashboard">
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          className={({ isActive }) =>
            `rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
              isActive
                ? "border-gold bg-gold text-ink-deep"
                : "border-slate-200 bg-white text-ink-deep hover:bg-slate-50"
            }`
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}
