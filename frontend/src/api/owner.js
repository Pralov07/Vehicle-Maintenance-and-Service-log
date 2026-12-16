import { api, toQuery } from "./client";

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
