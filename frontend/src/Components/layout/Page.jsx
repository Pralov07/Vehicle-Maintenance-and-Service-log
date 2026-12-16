import Container from "./Container";

// Standard wrapper for every logged-in page: light background, title and an
// optional action button on the right.
export default function Page({ eyebrow, title, subtitle, action, children }) {
  return (
    <section className="min-h-[70vh] bg-paper py-10">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="text-sm font-bold uppercase tracking-wide text-slate-500">{eyebrow}</p>
            )}
            <h1 className="font-display text-5xl font-bold text-ink-deep">{title}</h1>
            {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
          </div>
          {action}
        </div>
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  );
}
