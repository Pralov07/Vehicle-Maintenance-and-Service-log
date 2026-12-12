import { useState } from "react";
import Tabs from "./Tabs";

// White "record" card used on the landing page and the 404 page.
export default function ShowcaseCard({
  title,
  badge,
  mono = false,
  steps,
  initialStep = 1,
  rows,
  summaryLabel,
  summaryValue,
}) {
  const [step, setStep] = useState(initialStep);
  return (
    <div className="w-full rounded-3xl bg-white p-6 text-ink-deep shadow-2xl sm:p-8">
      <h2 className="font-display text-3xl font-bold">{title}</h2>
      <span
        className={`mt-2 inline-block rounded-md border-2 border-ink px-3 py-0.5 text-xs font-bold ${
          mono ? "font-mono" : ""
        }`}
      >
        {badge}
      </span>

      <Tabs variant="steps" options={steps} value={step} onChange={setStep} className="mt-6" />

      <ul className="mt-6">
        {rows.map((r) => (
          <li
            key={r.title}
            className="flex items-center justify-between gap-3 border-t border-slate-200 py-4"
          >
            <div>
              <p className="font-bold">{r.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{r.sub}</p>
            </div>
            {r.pill ? (
              <span className="shrink-0 rounded-full border border-ink px-3 py-1 text-xs font-bold text-ink">
                {r.pill}
              </span>
            ) : (
              <span className="shrink-0 font-bold">{r.value}</span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-2 rounded-xl bg-slate-100 p-4">
        <p className="text-xs text-slate-500">{summaryLabel}</p>
        <p className="font-display text-3xl font-bold">{summaryValue}</p>
      </div>
    </div>
  );
}
