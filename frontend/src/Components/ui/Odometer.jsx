export default function Odometer({ value, tone = "gold", className = "" }) {
  const digits = String(value).split("");
  return (
    <div className={`flex gap-1.5 ${className}`} aria-label={`Odometer ${value}`}>
      {digits.map((d, i) => {
        const last = i === digits.length - 1;
        return (
          <span
            key={i}
            className={`grid h-12 w-9 place-items-center rounded-md font-display text-3xl font-bold sm:h-14 sm:w-10 ${
              last
                ? "bg-gold text-ink-deep"
                : `bg-ink-deep ${tone === "white" ? "text-white" : "text-gold"}`
            }`}
          >
            {d}
          </span>
        );
      })}
    </div>
  );
}
