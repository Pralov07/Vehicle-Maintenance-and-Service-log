import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
  { value: "admin", label: "Admin" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const notice = location.state?.message; // e.g. "Registered successfully"

  const [role, setRole] = useState("owner");
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      // On success the user is stored and GuestRoute redirects to /dashboard.
      await login({ ...form, role });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Choose your account type to sign in."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-medium hover:text-ink hover:underline">
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Tabs options={ROLES} value={role} onChange={setRole} />
        <Alert type="success">{notice}</Alert>
        <Alert>{error}</Alert>
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
        />
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          labelAction={
            <Link to="/forgot-password" className="text-xs font-bold text-ink hover:underline">
              Forgot password?
            </Link>
          }
          placeholder="Your password"
          value={form.password}
          onChange={handleChange}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </AuthCard>
  );
}
