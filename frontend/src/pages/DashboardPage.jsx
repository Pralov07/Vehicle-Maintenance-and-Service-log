import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Odometer from "../components/ui/Odometer";
import { useAuth } from "../context/AuthContext";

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

function Row({ label, children }) {
  return (
    <div className="flex flex-col gap-1 border-t border-slate-200 py-4 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="font-bold text-ink-deep">{children}</dd>
    </div>
  );
}

export default function DashboardPage() {
  const { user, logout } = useAuth();

  const created = new Date(user.created_at);
  const createdDate = created.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const createdTime = created.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  const daysWithUs = Math.max(
    0,
    Math.floor((Date.now() - created.getTime()) / 86_400_000),
  );
  const roleLabel = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  return (
    <section className="bg-paper py-12">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Dashboard
            </p>
            <h1 className="font-display text-5xl font-bold text-ink-deep">
              Welcome back, {user.name.split(" ")[0]}
            </h1>
          </div>
          <Button variant="dark" onClick={logout}>
            Log out
          </Button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Profile summary */}
          <Card className="p-7">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gold font-display text-4xl font-bold text-ink-deep">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold text-ink-deep">
              {user.name}
            </h2>
            <p className="text-slate-500">{user.email}</p>
            <span className="mt-4 inline-block rounded-full border border-ink px-3 py-1 text-xs font-bold text-ink">
              {roleLabel}
            </span>
            <p className="mt-4 text-sm text-slate-600">{ROLE_INFO[user.role]}</p>
          </Card>

          {/* Account details */}
          <Card className="p-7 lg:col-span-2">
            <h2 className="font-display text-3xl font-bold text-ink-deep">
              Account details
            </h2>
            <dl className="mt-3">
              <Row label="Name">{user.name}</Row>
              <Row label="Role">{roleLabel}</Row>
              <Row label="Email">{user.email}</Row>
              {user.shop_name && <Row label="Garage name">{user.shop_name}</Row>}
              <Row label="Status">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                    STATUS_STYLE[user.status] ?? "bg-slate-100 text-slate-700"
                  }`}
                >
                  {user.status}
                </span>
              </Row>
              <Row label="Account created">
                {createdDate} at {createdTime}
              </Row>
            </dl>
          </Card>
        </div>

        {/* Fun stat in the app's odometer style */}
        <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl bg-ink p-7 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-white">
              Days with AutoLog
            </h2>
            <p className="text-sm text-slate-300">
              Counted from {createdDate}
            </p>
          </div>
          <Odometer value={String(daysWithUs).padStart(6, "0")} />
        </div>
      </Container>
    </section>
  );
}
