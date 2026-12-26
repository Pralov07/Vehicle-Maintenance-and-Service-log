import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

// Terms checkbox lives here so no extra file is needed.
function TermsCheckbox({ checked, onChange, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="terms" className="flex items-start gap-2 text-sm text-slate-600">
        <input
          id="terms"
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-invalid={error ? "true" : "false"}
          className="mt-0.5 h-4 w-4 shrink-0 accent-ink"
        />
        <span>
          I agree to the{" "}
          <Link
            to="/terms"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-ink hover:underline"
          >
            Terms &amp; Conditions
          </Link>
        </span>
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    role: "owner",
    shopName: "",
  });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validateRegister({ ...form, accepted });
    if (form.role === "garage" && !form.shopName.trim()) e.shopName = "Enter your garage name";
    setErrors(e);
    setServerError("");
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirm,
        role: form.role,
        shopName: form.shopName.trim(),
      });
      // Send the user to the sign-in page with a success message.
      navigate("/login", { state: { message: data.message } });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Sign up as a vehicle owner or as a garage."
      footer={
        <>
          Already registered?{" "}
          <Link to="/login" className="font-medium hover:text-ink hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Alert>{serverError}</Alert>
        <fieldset>
          <legend className="mb-1.5 text-sm font-bold text-ink-deep">Account type</legend>
          <div className="grid grid-cols-2 gap-3">
            {[["owner", "Vehicle owner"], ["garage", "Garage"]].map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 has-[:checked]:border-gold">
                <input type="radio" name="role" value={value} checked={form.role === value} onChange={handleChange} className="accent-ink" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {form.role === "garage" && (
          <Input id="shopName" name="shopName" label="Garage name" maxLength={120} value={form.shopName} onChange={handleChange} error={errors.shopName} />
        )}
        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Your name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          placeholder="At least 8 characters"
          hint="Use 8 or more characters with a letter and a number."
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <PasswordInput
          id="confirm"
          name="confirm"
          label="Confirm password"
          placeholder="Repeat password"
          value={form.confirm}
          onChange={handleChange}
          error={errors.confirm}
        />
        <TermsCheckbox
          checked={accepted}
          onChange={(e) => {
            setAccepted(e.target.checked);
            setErrors({ ...errors, terms: undefined });
          }}
          error={errors.terms}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
