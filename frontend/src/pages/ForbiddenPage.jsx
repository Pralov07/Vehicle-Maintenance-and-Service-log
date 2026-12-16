import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Odometer from "../components/ui/Odometer";

// Shown by RoleRoute when a logged-in user opens a page their role cannot use.
export default function ForbiddenPage() {
  return (
    <section className="bg-ink">
      <Container className="py-20 text-center sm:py-28">
        <div className="flex justify-center">
          <Odometer value="000403" tone="white" />
        </div>
        <h1 className="mt-8 font-display text-6xl font-bold text-slate-100 sm:text-7xl">
          Access denied.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-slate-300">
          Your account role does not have permission to open this page.
        </p>
        <Button as={Link} to="/dashboard" className="mt-8 px-7">
          Back to dashboard
        </Button>
      </Container>
    </section>
  );
}
