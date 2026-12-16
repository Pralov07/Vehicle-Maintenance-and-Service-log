import { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateVehicle } from "../../utils/validators";

// Used for both "Add vehicle" (initial = {}) and "Edit vehicle".
export default function VehicleForm({ initial = {}, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    make: initial.make ?? "",
    model: initial.model ?? "",
    year: initial.year ?? "",
    licensePlate: initial.license_plate ?? "",
    vin: initial.vin ?? "",
    mileage: initial.mileage ?? "",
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
    const found = validateVehicle(form);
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="make" name="make" label="Make" placeholder="Toyota" value={form.make} onChange={handleChange} error={errors.make} />
        <Input id="model" name="model" label="Model" placeholder="Corolla" value={form.model} onChange={handleChange} error={errors.model} />
        <Input id="year" name="year" type="number" label="Year" placeholder="2018" value={form.year} onChange={handleChange} error={errors.year} />
        <Input id="licensePlate" name="licensePlate" label="License plate" placeholder="BA 21 PA 4567" value={form.licensePlate} onChange={handleChange} error={errors.licensePlate} />
        <Input id="vin" name="vin" label="VIN (optional)" value={form.vin} onChange={handleChange} error={errors.vin} />
        <Input id="mileage" name="mileage" type="number" label="Mileage (km)" placeholder="0" value={form.mileage} onChange={handleChange} error={errors.mileage} />
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : initial.id ? "Save changes" : "Add vehicle"}
        </Button>
      </div>
    </form>
  );
}
