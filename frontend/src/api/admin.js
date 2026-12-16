import { api } from "./client";

export const getPlatformStats = () => api("/admin/stats");

// Users
export const getUsers = () => api("/admin/users");
export const setUserStatus = (id, status) =>
  api(`/admin/users/${id}/status`, { method: "PATCH", body: { status } });
export const makeUserAdmin = (id) => api(`/admin/users/${id}/make-admin`, { method: "PATCH" });
export const deleteUser = (id) => api(`/admin/users/${id}`, { method: "DELETE" });

// Service categories
export const getAdminCategories = () => api("/admin/categories");
export const createCategory = (name) => api("/admin/categories", { method: "POST", body: { name } });
export const updateCategory = (id, name) =>
  api(`/admin/categories/${id}`, { method: "PUT", body: { name } });
export const deleteCategory = (id) => api(`/admin/categories/${id}`, { method: "DELETE" });
