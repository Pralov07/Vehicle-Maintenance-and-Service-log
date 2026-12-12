import { useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Odometer from "../components/ui/Odometer";
import ShowcaseCard from "../components/ui/ShowcaseCard";

const rows = [
  { title: "URL path unmatched", sub: "No active log entry at this address", pill: "HTTP 404" },
  { title: "Vehicle records intact", sub: "All verified garage entries remain saved", pill: "Verified safe" },
  { title: "Previous view available", sub: "Use the Go back button to return", value: "Ready" },
];

export default function NotFoundPage() {
  const navigate = useNavigate();
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <section className="relative overflow-hidden bg-ink">
      <div className="pointer-events-none absolute -bottom-80 -right-48 h-[640px] w-[640px] rounded-full bg-ink-soft/70" />
      <Container className="relative grid items-center gap-12 pb-16 pt-8 lg:min-h-[calc(100vh-8rem)] lg:grid-cols-2 lg:gap-16">
        <div>
          <h1 className="font-display text-6xl font-bold leading-[0.95] text-slate-100 sm:text-7xl lg:text-8xl">
            This page isn’t
            <br />
            on the record.
          </h1>
          <p className="mt-6 max-w-md text-lg text-slate-300">
            The service entry or route you requested couldn’t be found. Head back to
            your previous page to keep tracking your vehicle history.
          </p>
          <Button onClick={goBack} className="mt-8 px-7">
            <span aria-hidden="true">←</span> Go back
          </Button>
          <Odometer value="000404" tone="white" className="mt-12" />
          <p className="mt-2 text-xs text-slate-300">Odometer status, unmatched route code</p>
        </div>

        <ShowcaseCard
          title="Route Lookup Failed"
          badge="ERR 404 NOT FOUND"
          mono
          steps={["Requested", "Not Found", "Recovered"]}
          rows={rows}
          summaryLabel="Diagnostic status"
          summaryValue="404 — Page Not Found"
        />
      </Container>
    </section>
  );
}
