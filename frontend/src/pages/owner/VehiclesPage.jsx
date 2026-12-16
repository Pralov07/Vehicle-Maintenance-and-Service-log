import { useEffect, useState } from "react";
import Page from "../../components/layout/Page";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import VehicleCard from "../../components/vehicles/VehicleCard";
import VehicleForm from "../../components/vehicles/VehicleForm";
import { createVehicle, deleteVehicle, getVehicles, updateVehicle } from "../../api/owner";

// OWNER: CRUD for vehicles  (Create / Read / Update / Delete)
export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null = closed, {} = new, vehicle = edit
  const [deleting, setDeleting] = useState(null);

  // READ
  useEffect(() => {
    getVehicles()
      .then((data) => setVehicles(data.vehicles))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // CREATE or UPDATE
  async function handleSave(form) {
    if (editing.id) {
      const data = await updateVehicle(editing.id, form);
      setVehicles(vehicles.map((v) => (v.id === data.vehicle.id ? data.vehicle : v)));
      setNotice("Vehicle updated");
    } else {
      const data = await createVehicle(form);
      setVehicles([...vehicles, data.vehicle]);
      setNotice("Vehicle added");
    }
    setEditing(null);
  }

  // DELETE
  async function handleDelete() {
    await deleteVehicle(deleting.id);
    setVehicles(vehicles.filter((v) => v.id !== deleting.id));
    setDeleting(null);
    setNotice("Vehicle removed");
  }

  return (
    <Page
      eyebrow="Owner"
      title="My Garage"
      subtitle="Your vehicles and their latest odometer reading."
      action={<Button onClick={() => { setNotice(""); setEditing({}); }}>+ Add vehicle</Button>}
    >
      <div className="flex flex-col gap-4">
        <Alert>{error}</Alert>
        <Alert type="success">{notice}</Alert>

        {loading ? (
          <p className="text-slate-500">Loading vehicles…</p>
        ) : vehicles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="font-display text-3xl font-bold text-ink-deep">No vehicles yet</p>
            <p className="mt-1 text-slate-600">Add your first vehicle to start logging services.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} onEdit={(x) => { setNotice(""); setEditing(x); }} onDelete={setDeleting} />
            ))}
          </div>
        )}
      </div>

      {editing && (
        <Modal title={editing.id ? "Edit vehicle" : "Add vehicle"} onClose={() => setEditing(null)}>
          <VehicleForm initial={editing} onSubmit={handleSave} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete vehicle?"
          message={`${deleting.make} ${deleting.model} (${deleting.license_plate}) and all of its service entries will be removed.`}
          confirmLabel="Delete"
          danger
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </Page>
  );
}
