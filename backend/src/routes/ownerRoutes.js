import { Router } from "express";
import {
  getDashboard, listCategories,
  listVehicles, addVehicle, editVehicle, removeVehicle,
  listLogs, addLog, editLog, removeLog,
  listReminders, addReminder, completeReminder, dismissReminder, listActiveJobs,
  previewExport, downloadCsv,
} from "../controllers/ownerController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// EVERY route in this file: must be logged in AND be an owner
router.use(protect, authorize("owner"));

// Dashboard + dropdown data
router.get("/dashboard", getDashboard);
router.get("/categories", listCategories);

// My Garage (vehicles)
router.get("/vehicles", listVehicles);
router.post("/vehicles", addVehicle);
router.put("/vehicles/:id", editVehicle);
router.delete("/vehicles/:id", removeVehicle);

// Service Log
router.get("/logs", listLogs);
router.post("/logs", addLog);
router.put("/logs/:id", editLog);
router.delete("/logs/:id", removeLog);

// Reminders & live repair status
router.get("/reminders", listReminders);
router.post("/reminders", addReminder);
router.patch("/reminders/:id/done", completeReminder);
router.delete("/reminders/:id", dismissReminder);
router.get("/jobs", listActiveJobs);

// Export & Print
router.get("/export", previewExport);
router.get("/export/csv", downloadCsv);

export default router;
