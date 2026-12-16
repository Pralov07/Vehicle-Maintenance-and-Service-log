import { api, toQuery } from "./client";

export const getGarageStats = () => api("/garage/stats");
export const getCustomerVehicles = (plate = "") => api(`/garage/vehicles${toQuery({ plate })}`);

// Job cards (shop progress board)
export const getJobs = () => api("/garage/jobs");
export const createJob = (data) => api("/garage/jobs", { method: "POST", body: data });
export const updateJob = (id, data) => api(`/garage/jobs/${id}`, { method: "PUT", body: data });
export const changeJobStatus = (id, status) =>
  api(`/garage/jobs/${id}/status`, { method: "PATCH", body: { status } });
