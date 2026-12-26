import { Link, Outlet } from "react-router-dom";
import OwnerTabs from "../../components/layout/OwnerTabs";
import { OwnerProvider } from "../../context/OwnerContext";
import { useAuth } from "../../hooks/useAuth";
import { formatDateTime } from "../../utils/format";

// Shell for the three owner tabs: tabs on top, shared vehicle data underneath.
export default function OwnerLayout() {
  const { user } = useAuth();
  return (
    <OwnerProvider>
      <section className="min-h-[75vh] bg-paper py-6">
        <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-8 2xl:px-16">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <OwnerTabs />
            <Link to="/profile" className="rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white">
              Edit profile
            </Link>
          </div>
          <div className="mt-6">
            <Outlet />
          </div>
          <p className="mt-10 text-xs text-slate-400 print:hidden">
            Signed in as {user.name} ({user.role}) · Account created {formatDateTime(user.created_at)}
          </p>
        </div>
      </section>
    </OwnerProvider>
  );
}
