import { useState } from "react";
import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { validateCategory } from "../../utils/validators";

export default function CategoryForm({ initial = {}, onSubmit, onCancel }) {
  const [name, setName] = useState(initial.name ?? "");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateCategory({ name });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setServerError("");
    try {
      await onSubmit(name.trim());
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Alert>{serverError}</Alert>
      <Input id="name" name="name" label="Category name" placeholder="Brakes" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : initial.id ? "Save name" : "Add category"}
        </Button>
      </div>
    </form>
  );
}
