import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// Login / register are hidden from users who are already signed in.
export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-10 text-center text-slate-400">Loading…</p>;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
