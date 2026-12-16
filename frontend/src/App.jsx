import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import TermsPage from "./pages/TermsPage";
import DashboardPage from "./pages/DashboardPage";
import NotFoundPage from "./pages/NotFoundPage";

import VehiclesPage from "./pages/owner/VehiclesPage";
import ServiceLogsPage from "./pages/owner/ServiceLogsPage";
import JobsPage from "./pages/garage/JobsPage";
import UsersPage from "./pages/admin/UsersPage";
import CategoriesPage from "./pages/admin/CategoriesPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route index element={<LandingPage />} />
        <Route path="terms" element={<TermsPage />} />

        {/* Guests only (logged-in users are sent to the dashboard) */}
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />

          {/* RBAC: each group is limited to one role */}
          <Route element={<RoleRoute roles={["owner"]} />}>
            <Route path="owner/vehicles" element={<VehiclesPage />} />
            <Route path="owner/logs" element={<ServiceLogsPage />} />
          </Route>
          <Route element={<RoleRoute roles={["garage"]} />}>
            <Route path="garage/jobs" element={<JobsPage />} />
          </Route>
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="admin/users" element={<UsersPage />} />
            <Route path="admin/categories" element={<CategoriesPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
