import { Logo } from "../layout/Navbar";
import Odometer from "../ui/Odometer";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[38%_1fr]">
      {/* Brand panel (desktop) */}
      <aside className="hidden flex-col bg-ink p-10 lg:flex">
        <Logo />
        <div className="my-auto">
          <h2 className="font-display text-5xl font-bold leading-[1.05] text-slate-100">
            Every service,
            <br />
            on the record.
          </h2>
          <p className="mt-4 max-w-xs text-slate-300">
            Owners, garages and admins share one clear history for every vehicle.
          </p>
          <Odometer value="042817" className="mt-6" />
          <p className="mt-2 text-xs text-slate-300">
            Odometer reading, logged at last service
          </p>
        </div>
      </aside>

      {/* Brand strip (mobile) */}
      <div className="bg-ink p-5 lg:hidden">
        <Logo />
      </div>

      <main className="flex min-h-[calc(100vh-5rem)] justify-center bg-paper px-6 py-10 lg:min-h-screen lg:pt-16">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-4xl font-bold text-ink-deep">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-5">{children}</div>
          {footer && <p className="mt-5 text-sm text-slate-500">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
