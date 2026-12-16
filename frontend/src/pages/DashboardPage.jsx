import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Page from "../components/layout/Page";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { getOwnerDashboard } from "../api/owner";
import { getGarageStats } from "../api/garage";
import { getPlatformStats } from "../api/admin";
import { capitalize, formatDateTime, formatMoney } from "../utils/format";

const ROLE_INFO = {
  owner: "Track every service, invoice and expense for your vehicles in one history.",
  garage: "Log jobs for customer vehicles and move them from check-in to pickup.",
  admin: "Approve garages, manage users and keep the shared records accurate.",
};

const STATUS_STYLE = {
  active: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-800",
};

// Each role sees its own numbers and shortcuts (RBAC in the UI)
const ROLE_CONFIG = {
  owner: {
    load: getOwnerDashboard,
    stats: (d) => [
      ["Total spent", formatMoney(d.total_spent)],
      ["This month", formatMoney(d.this_month)],
      ["Service entries", d.entries],
      ["Vehicles", d.perVehicle?.length ?? 0],
    ],
    links: [
      { label: "My Garage", to: "/owner/vehicles" },
      { label: "Service Log", to: "/owner/logs" },
    ],
  },
  garage: {
    load: getGarageStats,
    stats: (d) => [
      ["Billed today", formatMoney(d.billed_today)],
      ["Billed this month", formatMoney(d.billed_this_month)],
      ["Estimates", d.estimates],
    ],
    links: [{ label: "Job Board", to: "/garage/jobs" }],
  },
  admin: {
    load: getPlatformStats,
    stats: (d) => [
      ["Users", d.users],
      ["Garages", d.garages],
      ["Vehicles", d.vehicles],
      ["Active jobs", d.active_jobs],
    ],
    links: [
      { label: "Manage users", to: "/admin/users" },
      { label: "Categories", to: "/admin/categories" },
    ],
  },
};

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-t border-slate-200 py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="font-bold text-ink-deep">{children}</dd>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const config = ROLE_CONFIG[user.role];
  const [stats, setStats] = useState([]);

  useEffect(() => {
    config
      .load()
      .then((data) => setStats(config.stats(data)))
      .catch(() => setStats([]));
  }, [config]);

  return (
    <Page eyebrow="Dashboard" title={`Welcome back, ${user.name.split(" ")[0]}`}>
      {stats.length > 0 && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-ink p-5">
              <p className="text-sm text-slate-300">{label}</p>
              <p className="mt-1 font-display text-4xl font-bold text-gold">{value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-7">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gold font-display text-4xl font-bold text-ink-deep">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold text-ink-deep">{user.name}</h2>
          <p className="text-slate-500">{user.email}</p>
          <span className="mt-4 inline-block rounded-full border border-ink px-3 py-1 text-xs font-bold text-ink">
            {capitalize(user.role)}
          </span>
          <p className="mt-4 text-sm text-slate-600">{ROLE_INFO[user.role]}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {config.links.map((l) => (
              <Button key={l.to} as={Link} to={l.to} className="min-h-10 px-4 text-sm">
                {l.label}
              </Button>
            ))}
          </div>
        </Card>

        <Card className="p-7 lg:col-span-2">
          <h2 className="font-display text-3xl font-bold text-ink-deep">Account details</h2>
          <dl className="mt-3">
            <Row label="Name">{user.name}</Row>
            <Row label="Role">{capitalize(user.role)}</Row>
            <Row label="Email">{user.email}</Row>
            {user.shop_name && <Row label="Garage name">{user.shop_name}</Row>}
            <Row label="Status">
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${STATUS_STYLE[user.status] ?? "bg-slate-100 text-slate-700"}`}>
                {user.status}
              </span>
            </Row>
            <Row label="Account created">{formatDateTime(user.created_at)}</Row>
          </dl>
        </Card>
      </div>
    </Page>
  );
}
