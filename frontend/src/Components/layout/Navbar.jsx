import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

export function Logo({ onClick }) {
  return (
    <Link to="/" onClick={onClick} className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-gold text-ink-deep">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
          <circle cx="12" cy="12" r="5.5" />
          <path d="M9.6 12.2l1.7 1.7 3.2-3.4" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block font-display text-2xl font-bold text-white">AutoLog</span>
        <span className="block text-[11px] text-slate-300">Vehicle maintenance &amp; service log</span>
      </span>
    </Link>
  );
}

const links = [
  { label: "Features", to: "/#features" },
  { label: "How it works", to: "/#how-it-works" },
  { label: "Terms & Conditions", to: "/terms" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    close();
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-ink/95 backdrop-blur">
      <Container className="flex h-20 items-center justify-between">
        <Logo onClick={close} />

        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Button as={Link} to="/dashboard" className="min-h-10 px-5 text-sm">
                Dashboard
              </Button>
              <Button variant="ghost" onClick={handleLogout} className="min-h-10 px-5 text-sm">
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" className="min-h-10 px-5 text-sm">
                Sign in
              </Button>
              <Button as={Link} to="/register" className="min-h-10 px-5 text-sm">
                Create account
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="grid h-10 w-10 place-items-center rounded-lg text-white hover:bg-white/10 md:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </Container>

      {open && (
        <div className="border-t border-white/10 md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={close}
                className="rounded-lg px-3 py-3 font-medium text-slate-200 hover:bg-white/10"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3">
              {user ? (
                <>
                  <Button as={Link} to="/dashboard" onClick={close}>
                    Dashboard
                  </Button>
                  <Button variant="ghost" onClick={handleLogout}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/login" onClick={close} variant="ghost">
                    Sign in
                  </Button>
                  <Button as={Link} to="/register" onClick={close}>
                    Create account
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
