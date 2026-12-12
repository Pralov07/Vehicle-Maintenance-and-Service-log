import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: "🚗",
    title: "For owners",
    description: "Keep every service, invoice and expense for your vehicle in one searchable history.",
  },
  {
    icon: "🔧",
    title: "For garages",
    description: "Log work as it happens, move jobs from check-in to pickup, and earn a verified badge.",
  },
  {
    icon: "🛡️",
    title: "For admins",
    description: "Oversee garages and records, and keep the shared history accurate and trustworthy.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-paper py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold text-ink-deep sm:text-5xl">
            One record, three roles
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Everyone sees the same clear history for every vehicle.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </Container>
    </section>
  );
}
