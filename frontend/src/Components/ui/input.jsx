export default function Input({
  label,
  id,
  error,
  hint,
  labelAction,
  right,
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {(label || labelAction) && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="text-sm font-bold text-ink-deep">
            {label}
          </label>
          {labelAction}
        </div>
      )}
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? "true" : "false"}
          className={`min-h-11 w-full rounded-lg border bg-white px-3 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-ink focus:ring-2 focus:ring-ink/15 ${
            error ? "border-red-500" : "border-slate-200"
          } ${right ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {right && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-2">{right}</div>
        )}
      </div>
      {error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
