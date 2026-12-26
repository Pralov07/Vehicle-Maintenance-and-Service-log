import { Router } from "express";
import {
  getStats, listCategories,
  listVehicles, vehicleHistory,
  listJobs, addJob, editJob, changeJobStatus,
  listEstimates, getEstimate, addEstimate, completeEstimate, removeEstimate,
  listReceipts, downloadReceiptsCsv, downloadReceipt,
} from "../controllers/garageController.js";
import { protect, authorize } from "../middleware/auth.js";

import { listMechanics, addMechanic, removeMechanic } from "../controllers/mechanicController.js";

const router = Router();

// EVERY route in this file: logged in AND a garage.
// (Admins can open the "Garage view" too, see the admin header in the prototype.)
router.use(protect, authorize("garage", "admin"));

router.get("/stats", getStats);
router.get("/categories", listCategories);

// Customer vehicles
router.get("/vehicles", listVehicles);
router.get("/vehicles/:id/history", vehicleHistory);

// Shop progress board
router.get("/jobs", listJobs);
router.post("/jobs", addJob);
router.put("/jobs/:id", editJob);
router.patch("/jobs/:id/status", changeJobStatus);

// Estimates
router.get("/estimates", listEstimates);
router.get("/estimates/:id", getEstimate);
router.post("/estimates", addEstimate);
router.patch("/estimates/:id/complete", completeEstimate);
router.delete("/estimates/:id", removeEstimate);

// Receipts (the fixed path "/export" must come BEFORE "/:id")
router.get("/receipts", listReceipts);
router.get("/receipts/export", downloadReceiptsCsv);
router.get("/receipts/:id/download", downloadReceipt);

// Workshop staff
router.get("/mechanics", listMechanics);
router.post("/mechanics", addMechanic);
router.delete("/mechanics/:id", removeMechanic);

export default router;
