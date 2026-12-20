import { Outlet } from "react-router-dom";
import Container from "../../components/layout/Container";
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
        <Container>
          <OwnerTabs />
          <div className="mt-6">
            <Outlet />
          </div>
          <p className="mt-10 text-xs text-slate-400 print:hidden">
            Signed in as {user.name} ({user.role}) · Account created {formatDateTime(user.created_at)}
          </p>
        </Container>
      </section>
    </OwnerProvider>
  );
}
