import { Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ForbiddenPage from "../pages/ForbiddenPage";

// RBAC on the frontend: only the listed roles may open the nested pages.
// (The backend enforces the same rule, this just gives a friendly 403 page.)
export default function RoleRoute({ roles }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <ForbiddenPage />;
  return <Outlet />;
}
