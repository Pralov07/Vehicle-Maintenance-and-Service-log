import { useState } from "react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateJob } from "../../utils/validators";

export default function JobForm({ initial = {}, vehicles, onSubmit, onCancel }) {
  const editing = Boolean(initial.id);
  const [form, setForm] = useState({
    vehicleId: initial.vehicle_id ?? "",
    task: initial.task ?? "",
    mechanic: initial.mechanic ?? "",
    laborHours: initial.labor_hours ?? "",
    laborCost: initial.labor_cost ?? "",
    partsCost: initial.parts_cost ?? "",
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
    const found = validateJob(form, editing);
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
      <Select id="vehicleId" name="vehicleId" label="Customer vehicle" value={form.vehicleId} onChange={handleChange} error={errors.vehicleId} disabled={editing}>
        <option value="">Select a vehicle</option>
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.license_plate} · {v.make} {v.model} ({v.owner_name})
          </option>
        ))}
      </Select>
      <Input id="task" name="task" label="Task" placeholder="Front pads replaced" value={form.task} onChange={handleChange} error={errors.task} />
      <Input id="mechanic" name="mechanic" label="Mechanic (optional)" value={form.mechanic} onChange={handleChange} error={errors.mechanic} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input id="laborHours" name="laborHours" type="number" step="0.1" label="Labor hours" value={form.laborHours} onChange={handleChange} error={errors.laborHours} />
        <Input id="laborCost" name="laborCost" type="number" step="0.01" label="Labor cost" value={form.laborCost} onChange={handleChange} error={errors.laborCost} />
        <Input id="partsCost" name="partsCost" type="number" step="0.01" label="Parts cost" value={form.partsCost} onChange={handleChange} error={errors.partsCost} />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : editing ? "Save changes" : "Create job card"}
        </Button>
      </div>
    </form>
  );
}
