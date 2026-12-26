import { Routes, Route, Navigate } from "react-router-dom";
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

import OwnerLayout from "./pages/owner/OwnerLayout";
import MyGaragePage from "./pages/owner/MyGaragePage";
import ServiceLogsPage from "./pages/owner/ServiceLogsPage";
import ExportPage from "./pages/owner/ExportPage";
import WorkshopPage from "./pages/garage/WorkshopPage";
import BillingPage from "./pages/garage/BillingPage";
import UsersPage from "./pages/admin/UsersPage";
import CategoriesPage from "./pages/admin/CategoriesPage";

import AboutPage from "./pages/AboutPage";
import ProfilePage from "./pages/ProfilePage";
import NoticesPage from "./pages/NoticesPage";
import DocumentsPage from "./pages/owner/DocumentsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route index element={<LandingPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="terms" element={<TermsPage />} />

        {/* Guests only (logged-in users are sent to the dashboard) */}
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="notices" element={<NoticesPage />} />

          {/* RBAC: each group is limited to one role */}
          <Route element={<RoleRoute roles={["owner"]} />}>
            <Route element={<OwnerLayout />}>
              <Route path="owner/garage" element={<MyGaragePage />} />
              <Route path="owner/logs" element={<ServiceLogsPage />} />
              <Route path="owner/export" element={<ExportPage />} />
            </Route>
            <Route path="owner/documents" element={<DocumentsPage />} />
            <Route path="owner/vehicles" element={<Navigate to="/owner/garage" replace />} />
          </Route>
          <Route element={<RoleRoute roles={["garage"]} />}>
            <Route path="garage/workshop" element={<WorkshopPage />} />
            <Route path="garage/billing" element={<BillingPage />} />
            <Route path="garage/jobs" element={<Navigate to="/garage/workshop" replace />} />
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
