export default function Select({ label, id, error, children, className = "", ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-bold text-ink-deep">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={error ? "true" : "false"}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-slate-900 outline-none focus:border-ink focus:ring-2 focus:ring-ink/15 disabled:bg-slate-100 ${
          error ? "border-red-500" : "border-slate-200"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
