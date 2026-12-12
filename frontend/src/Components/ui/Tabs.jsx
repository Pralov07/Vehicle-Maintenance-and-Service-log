// variant "toggle": Owner / Garage switch.  variant "steps": status stepper.
export default function Tabs({
  options,
  value,
  onChange,
  variant = "toggle",
  className = "",
}) {
  if (variant === "steps") {
    return (
      <div role="tablist" className={`grid grid-cols-3 gap-1.5 ${className}`}>
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={i === value}
            onClick={() => onChange?.(i)}
            className={`rounded-md px-1 py-2.5 text-xs font-bold transition-colors sm:text-sm ${
              i === value
                ? "bg-ink text-white"
                : i < value
                  ? "bg-[#dfe7e7] text-ink"
                  : "bg-slate-100 text-slate-500"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`flex overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange?.(o.value)}
          className={`h-10 flex-1 rounded-xl text-sm font-bold transition-colors ${
            o.value === value ? "bg-ink text-white" : "text-ink-deep hover:bg-slate-50"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
