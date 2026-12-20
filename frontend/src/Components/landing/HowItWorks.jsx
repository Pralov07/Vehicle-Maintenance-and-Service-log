import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

const steps = [
  { title: "Create an account", text: "Sign up as a vehicle owner and accept the terms." },
  { title: "Add your vehicle", text: "Register the vehicle and its current odometer reading." },
  { title: "Log every service", text: "Your garage verifies its work and you can add your own entries." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl font-bold text-ink-deep sm:text-5xl">
            How it works
          </h2>
          <p className="mt-3 text-lg text-slate-600">Three steps to a complete service history.</p>
        </div>

        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-gold font-display text-2xl font-bold text-ink-deep">
                {i + 1}
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink-deep">{s.title}</h3>
              <p className="mt-1 text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 rounded-3xl bg-ink px-6 py-12 text-center">
          <h3 className="font-display text-4xl font-bold text-white">Ready to start your log?</h3>
          <p className="mt-2 text-slate-300">It only takes a minute to create an account.</p>
          <Button as={Link} to="/register" className="mt-6 px-8">
            Get started free
          </Button>
        </div>
      </Container>
    </section>
  );
}
