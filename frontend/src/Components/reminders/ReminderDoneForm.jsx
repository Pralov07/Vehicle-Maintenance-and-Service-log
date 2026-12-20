import { useState } from "react";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateReminderDone } from "../../utils/validators";

// "Mark done and log it": completes the reminder and writes a service-log entry
export default function ReminderDoneForm({ reminder, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    cost: "",
    categoryId: "",
    mileage: reminder.vehicle_mileage ?? "",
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
    const found = validateReminderDone(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit({ logIt: true, ...form });
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <p className="text-slate-600">
        <strong>{reminder.task}</strong> on {reminder.make} {reminder.model} will be marked as done and
        added to your service log.
      </p>
      <Alert>{serverError}</Alert>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="cost" name="cost" type="number" step="0.01" label="Cost" placeholder="0" value={form.cost} onChange={handleChange} error={errors.cost} />
        <Input id="mileage" name="mileage" type="number" label="Mileage (km)" value={form.mileage} onChange={handleChange} error={errors.mileage} />
      </div>
      <Select id="categoryId" name="categoryId" label="Category" value={form.categoryId} onChange={handleChange}>
        <option value="">No category</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Mark done and log it"}
        </Button>
      </div>
    </form>
  );
}
