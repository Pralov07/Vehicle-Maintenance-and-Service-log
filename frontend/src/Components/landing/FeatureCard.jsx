import Card from "../ui/Card";

export default function FeatureCard({ icon, title, description }) {
  return (
    <Card className="p-7 transition-shadow hover:shadow-md">
      <div className="grid h-12 w-12 place-items-center rounded-xl bg-gold/20 text-2xl">
        {icon}
      </div>
      <h3 className="mt-4 font-display text-2xl font-bold text-ink-deep">{title}</h3>
      <p className="mt-2 text-slate-600">{description}</p>
    </Card>
  );
}
