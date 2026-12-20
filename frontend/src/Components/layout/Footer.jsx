import { Link } from "react-router-dom";
import Container from "./Container";

export default function Footer() {
  return (
    <footer className="bg-ink print:hidden">
      <Container className="flex flex-col gap-2 py-6 text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium">Owner · Garage · Admin</p>
        <p className="flex items-center gap-4">
          <Link to="/terms" className="hover:text-white">
            Terms &amp; Conditions
          </Link>
          <span>© {new Date().getFullYear()} AutoLog</span>
        </p>
      </Container>
    </footer>
  );
}
