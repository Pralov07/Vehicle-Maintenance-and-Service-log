import { api, BASE, toQuery } from "./client";

export const getOwnerDashboard = () => api("/owner/dashboard");
export const getCategories = () => api("/owner/categories");

// Vehicles (My Garage)
export const getVehicles = () => api("/owner/vehicles");
export const createVehicle = (data) => api("/owner/vehicles", { method: "POST", body: data });
export const updateVehicle = (id, data) => api(`/owner/vehicles/${id}`, { method: "PUT", body: data });
export const deleteVehicle = (id) => api(`/owner/vehicles/${id}`, { method: "DELETE" });

// Service log
export const getLogs = (filters) => api(`/owner/logs${toQuery(filters)}`);
export const createLog = (data) => api("/owner/logs", { method: "POST", body: data });
export const updateLog = (id, data) => api(`/owner/logs/${id}`, { method: "PUT", body: data });
export const deleteLog = (id) => api(`/owner/logs/${id}`, { method: "DELETE" });

// Reminders and live repair status
export const getReminders = () => api("/owner/reminders");
export const createReminder = (data) => api("/owner/reminders", { method: "POST", body: data });
export const completeReminder = (id, data) =>
  api(`/owner/reminders/${id}/done`, { method: "PATCH", body: data });
export const dismissReminder = (id) => api(`/owner/reminders/${id}`, { method: "DELETE" });
export const getActiveJobs = () => api("/owner/jobs");

// Export and print
export const getExportPreview = (filters) => api(`/owner/export${toQuery(filters)}`);
// The CSV is a normal file download, so the browser just opens this address
export const csvDownloadUrl = (filters) => `${BASE}/owner/export/csv${toQuery(filters)}`;
