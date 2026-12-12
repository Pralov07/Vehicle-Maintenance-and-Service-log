const variants = {
  primary: "bg-gold text-ink-deep hover:bg-gold-dark",
  dark: "bg-ink text-white hover:bg-ink-soft",
  ghost: "border border-white/20 bg-white/5 text-white hover:bg-white/10",
  outline: "border border-slate-300 text-ink hover:bg-slate-50",
  light: "bg-white text-ink hover:bg-slate-100",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  className = "",
  children,
  ...props
}) {
  return (
    <Component
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
