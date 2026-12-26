import Page from "../components/layout/Page";
import photo from "../assets/mechanic-car.webp";

export default function AboutPage() {
  return (
    <Page title="About AutoLog" subtitle="A service record that stays with the vehicle.">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <p className="max-w-prose text-lg">
          Owners keep their vehicles, costs, reminders and papers together. The garage records each repair
          on a job card, and the admin manages accounts, service categories and notices.
        </p>
        <img src={photo} alt="A mechanic fitting a wheel on a car" className="w-full rounded-lg bg-white p-6" />
      </div>
    </Page>
  );
}
