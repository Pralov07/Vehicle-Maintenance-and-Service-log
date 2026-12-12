import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

const sections = [
  {
    title: "1. Acceptance of terms",
    body: "By creating an account or using AutoLog, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use the service.",
  },
  {
    title: "2. Accounts and roles",
    body: "AutoLog offers owner, garage and admin accounts. You are responsible for keeping your login details confidential and for all activity under your account.",
  },
  {
    title: "3. Vehicle and service records",
    body: "You must provide accurate vehicle and service information. Garages are responsible for the accuracy of the work and invoices they record. Entries added by owners are marked as owner entries.",
  },
  {
    title: "4. Acceptable use",
    body: "You agree not to submit false records, attempt to gain unauthorized access, disrupt other users, or use AutoLog for any unlawful purpose.",
  },
  {
    title: "5. Privacy",
    body: "We collect and use personal and vehicle information only as needed to operate the service. We do not sell your personal data to third parties.",
  },
  {
    title: "6. Termination",
    body: "We may suspend or terminate accounts that violate these terms. You may stop using the service and request deletion of your account at any time.",
  },
  {
    title: "7. Changes and contact",
    body: "We may update these terms from time to time. Questions? Contact us at support@autolog.app.",
  },
];

export default function TermsPage() {
  return (
    <section className="bg-paper py-16">
      <Container className="max-w-3xl">
        <h1 className="font-display text-5xl font-bold text-ink-deep">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

        <div className="mt-8 flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {sections.map((s) => (
            <div key={s.title}>
              <h2 className="text-lg font-bold text-ink-deep">{s.title}</h2>
              <p className="mt-1 text-slate-600">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button as={Link} to="/register">
            Create account
          </Button>
          <Button as={Link} to="/" variant="outline">
            Back to home
          </Button>
        </div>
      </Container>
    </section>
  );
}
