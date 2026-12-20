import { Router } from "express";
import {
  getStats,
  getUsers, changeUserStatus, removeUser,
  listCategories, addCategory, editCategory, removeCategory,
  listExports, removeExport, removeOldExports,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

// EVERY route in this file: logged in AND an admin
router.use(protect, authorize("admin"));

router.get("/stats", getStats);

// Users
router.get("/users", getUsers);
router.patch("/users/:id/status", changeUserStatus);
// (No "make admin" route: there is one fixed admin login, see seedData.js)
router.delete("/users/:id", removeUser);

// Service categories
router.get("/categories", listCategories);
router.post("/categories", addCategory);
router.put("/categories/:id", editCategory);
router.delete("/categories/:id", removeCategory);

// Export records
router.get("/exports", listExports);
router.delete("/exports", removeOldExports); // ?olderThanDays=30
router.delete("/exports/:id", removeExport);

export default router;
