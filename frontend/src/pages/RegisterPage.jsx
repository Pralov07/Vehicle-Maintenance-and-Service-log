import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Tabs from "../components/ui/Tabs";

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "garage", label: "Garage" },
];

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
  const [role, setRole] = useState("owner");
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email.";
    if (form.password.length < 6) e.password = "Use at least 6 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    if (!accepted) e.terms = "You must accept the Terms & Conditions to continue.";
    return e;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setSuccess("");
      return;
    }
    // TODO: call your register API here
    console.log("Register", { role, ...form });
    setSuccess("Account created successfully!");
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Choose the account type that fits you."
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
        <Tabs options={ROLES} value={role} onChange={setRole} />
        <Alert type="success">{success}</Alert>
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
          placeholder="At least 6 characters"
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
          onChange={(e) => setAccepted(e.target.checked)}
          error={errors.terms}
        />
        <Button type="submit">Create account</Button>
      </form>
    </AuthCard>
  );
}
