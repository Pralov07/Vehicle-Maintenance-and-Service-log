import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";
import Odometer from "../ui/Odometer";
import mechanicCar from "../../assets/mechanic-car.webp";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink">
      <div className="pointer-events-none absolute -bottom-80 -right-48 h-[640px] w-[640px] rounded-full bg-ink-soft/70" />
      <Container className="relative grid items-center gap-12 pb-16 pt-8 lg:min-h-[calc(100vh-8rem)] lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="font-display text-6xl font-bold leading-[0.95] text-slate-100 sm:text-7xl lg:text-8xl">
            Every service,
            <br />
            on the record.
          </h1>
          <p className="mt-6 max-w-sm text-lg text-slate-300">
            Owners, garages and admins share one clear history for every vehicle.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} to="/register" className="px-7">
              Get started free
            </Button>
            <Button as={Link} to="/#features" variant="ghost" className="px-7">
              See features
            </Button>
          </div>
          <Odometer value="042817" className="mt-12" />
          <p className="mt-2 text-xs text-slate-300">
            Odometer reading, logged at last service
          </p>
        </div>

        <div className="w-full rounded-3xl bg-white p-6 shadow-2xl sm:p-10">
          <img
            src={mechanicCar}
            alt="A mechanic fitting a wheel on a blue car"
            className="mx-auto h-auto w-full max-w-md object-contain"
          />
        </div>
      </Container>
    </section>
  );
}
