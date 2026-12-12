import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import Tabs from "../components/ui/Tabs";
import { useAuth } from "../context/AuthContext";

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
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("owner");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    shopName: "",
  });
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Same rules as the backend validator (password: 8 to 72 characters)
  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Name must be at least 2 characters.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email.";
    if (form.password.length < 8) e.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    if (!accepted) e.terms = "You must accept the Terms & Conditions to continue.";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError("");
    if (Object.keys(e).length) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        confirmPassword: form.confirm,
        role,
        ...(role === "garage" && form.shopName.trim() ? { shopName: form.shopName } : {}),
      });
      // Send the user to sign in; the message tells garages about admin approval.
      navigate("/login", { state: { message: data.message } });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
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
        <Alert>{serverError}</Alert>
        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Your name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        {role === "garage" && (
          <Input
            id="shopName"
            name="shopName"
            label="Garage / shop name"
            placeholder="e.g. Himal Auto Works"
            value={form.shopName}
            onChange={handleChange}
          />
        )}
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
        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
