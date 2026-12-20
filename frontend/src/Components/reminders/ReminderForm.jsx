import { useState } from "react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateReminder } from "../../utils/validators";

export default function ReminderForm({ vehicles, defaultVehicleId, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    vehicleId: defaultVehicleId ?? "",
    task: "",
    dueDate: "",
    dueMileage: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateReminder(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit(form);
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert>{serverError}</Alert>
      <Select id="vehicleId" name="vehicleId" label="Vehicle" value={form.vehicleId} onChange={handleChange} error={errors.vehicleId}>
        <option value="">Select a vehicle</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.make} {v.model} · {v.license_plate}
          </option>
        ))}
      </Select>
      <Input id="task" name="task" label="Task" placeholder="Oil change" value={form.task} onChange={handleChange} error={errors.task} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="dueDate" name="dueDate" type="date" label="Due date" value={form.dueDate} onChange={handleChange} error={errors.dueDate} />
        <Input id="dueMileage" name="dueMileage" type="number" label="Or due at (km)" placeholder="6200" value={form.dueMileage} onChange={handleChange} error={errors.dueMileage} />
      </div>
      <p className="-mt-2 text-xs text-slate-500">Enter a date, a mileage, or both.</p>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Add reminder"}
        </Button>
      </div>
    </form>
  );
}
