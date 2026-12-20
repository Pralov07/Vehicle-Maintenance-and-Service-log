import { useEffect, useState } from "react";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import VehicleTile from "../../components/vehicles/VehicleTile";
import VehicleForm from "../../components/vehicles/VehicleForm";
import ReminderForm from "../../components/reminders/ReminderForm";
import ReminderDoneForm from "../../components/reminders/ReminderDoneForm";
import ReminderTable from "../../components/reminders/ReminderTable";
import FinancialDashboard from "../../components/dashboard/FinancialDashboard";
import { useOwner } from "../../hooks/useOwner";
import {
  completeReminder, createReminder, createVehicle, deleteVehicle, dismissReminder,
  getActiveJobs, getCategories, getOwnerDashboard, getReminders, updateVehicle,
} from "../../api/owner";

const JOB_STATUS = { checked_in: "Checked-in", in_progress: "In progress", ready: "Ready for pickup" };

// OWNER tab 1: vehicles (CRUD), reminders, live repair status and spending
export default function MyGaragePage() {
  const { vehicles, setVehicles, active, setActiveId, loading, error: vehicleError } = useOwner();

  const [dashboard, setDashboard] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editingVehicle, setEditingVehicle] = useState(null); // null | {} (new) | vehicle
  const [deletingVehicle, setDeletingVehicle] = useState(null);
  const [addingReminder, setAddingReminder] = useState(false);
  const [doneReminder, setDoneReminder] = useState(null);
  const [dismissing, setDismissing] = useState(null);

  // The reminder list, repair status and spending all depend on the data that vehicle /
  // reminder changes touch, so they are simply loaded again (reloadKey) after every change.
  const [reloadKey, setReloadKey] = useState(0);
  const loadSide = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let ignore = false;
    Promise.all([getOwnerDashboard(), getReminders(), getActiveJobs(), getCategories()])
      .then(([d, r, j, c]) => {
        if (ignore) return;
        setDashboard(d);
        setReminders(r.reminders);
        setJobs(j.jobs);
        setCategories(c.categories);
        setError("");
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // CREATE or UPDATE a vehicle
  async function saveVehicle(form) {
    if (editingVehicle.id) {
      const data = await updateVehicle(editingVehicle.id, form);
      setVehicles(vehicles.map((v) => (v.id === data.vehicle.id ? data.vehicle : v)));
      setNotice("Vehicle updated");
    } else {
      const data = await createVehicle(form);
      setVehicles([...vehicles, data.vehicle]);
      setActiveId(data.vehicle.id);
      setNotice("Vehicle added");
    }
    setEditingVehicle(null);
    loadSide();
  }

  // DELETE a vehicle
  async function removeVehicle() {
    await deleteVehicle(deletingVehicle.id);
    setVehicles(vehicles.filter((v) => v.id !== deletingVehicle.id));
    setDeletingVehicle(null);
    setNotice("Vehicle removed");
    loadSide();
  }

  // CREATE a reminder
  async function saveReminder(form) {
    await createReminder(form);
    setAddingReminder(false);
    setNotice("Reminder added");
    loadSide();
  }

  // "Mark done and log it"
  async function finishReminder(form) {
    await completeReminder(doneReminder.id, form);
    setDoneReminder(null);
    setNotice("Reminder done and added to your service log");
    loadSide();
  }

  // "Dismiss"
  async function removeReminder() {
    await dismissReminder(dismissing.id);
    setDismissing(null);
    setNotice("Reminder dismissed");
    loadSide();
  }

  return (
    <div className="flex flex-col gap-4">
      <Alert>{error || vehicleError}</Alert>
      <Alert type="success">{notice}</Alert>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* LEFT: vehicles + reminders */}
        <div className="flex min-w-0 flex-col gap-8">
          <section>
            <h2 className="font-display text-3xl font-bold text-ink-deep">Digital Garage Hub</h2>
            <p className="text-xs text-slate-500">Your registered vehicles. Select one to use it elsewhere.</p>
            <Button className="mt-3 min-h-10 px-5 text-sm" onClick={() => { setNotice(""); setEditingVehicle({}); }}>
              Add vehicle
            </Button>

            {loading ? (
              <p className="mt-4 text-sm text-slate-500">Loading vehicles…</p>
            ) : vehicles.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                No vehicles yet. Add your first vehicle to start logging services.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {vehicles.map((v) => (
                  <VehicleTile
                    key={v.id}
                    vehicle={v}
                    selected={active?.id === v.id}
                    onSelect={(x) => setActiveId(x.id)}
                    onEdit={(x) => { setNotice(""); setEditingVehicle(x); }}
                    onDelete={setDeletingVehicle}
                  />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-display text-3xl font-bold text-ink-deep">Reminders &amp; Repair Status</h2>

            {jobs.length > 0 && (
              <div className="mt-3 flex flex-col gap-2">
                {jobs.map((j) => (
                  <div key={j.id} className="rounded-lg border border-slate-200 bg-white p-3">
                    <p className="text-xs font-bold text-ink-deep">
                      {JOB_STATUS[j.status]} · {j.garage_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {j.make} {j.model} ({j.license_plate}) · {j.task}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <Button className="mt-3 min-h-10 px-5 text-sm" onClick={() => { setNotice(""); setAddingReminder(true); }} disabled={vehicles.length === 0}>
              Add reminder
            </Button>
            <div className="mt-3">
              <ReminderTable reminders={reminders} onDone={setDoneReminder} onDismiss={setDismissing} />
            </div>
          </section>
        </div>

        {/* RIGHT: money */}
        <FinancialDashboard data={dashboard} />
      </div>

      {editingVehicle && (
        <Modal title={editingVehicle.id ? "Update vehicle" : "Add vehicle"} onClose={() => setEditingVehicle(null)}>
          <VehicleForm initial={editingVehicle} onSubmit={saveVehicle} onCancel={() => setEditingVehicle(null)} />
        </Modal>
      )}
      {deletingVehicle && (
        <ConfirmDialog
          title="Remove vehicle?"
          message={`${deletingVehicle.make} ${deletingVehicle.model} (${deletingVehicle.license_plate}) and all of its service entries and reminders will be removed.`}
          confirmLabel="Remove"
          danger
          onConfirm={removeVehicle}
          onCancel={() => setDeletingVehicle(null)}
        />
      )}
      {addingReminder && (
        <Modal title="Add reminder" onClose={() => setAddingReminder(false)}>
          <ReminderForm vehicles={vehicles} defaultVehicleId={active?.id} onSubmit={saveReminder} onCancel={() => setAddingReminder(false)} />
        </Modal>
      )}
      {doneReminder && (
        <Modal title="Mark done and log it" onClose={() => setDoneReminder(null)}>
          <ReminderDoneForm reminder={doneReminder} categories={categories} onSubmit={finishReminder} onCancel={() => setDoneReminder(null)} />
        </Modal>
      )}
      {dismissing && (
        <ConfirmDialog
          title="Dismiss reminder?"
          message={`"${dismissing.task}" will be removed from your reminders.`}
          confirmLabel="Dismiss"
          danger
          onConfirm={removeReminder}
          onCancel={() => setDismissing(null)}
        />
      )}
    </div>
  );
}
