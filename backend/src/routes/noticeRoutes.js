import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listNotices, addNotice, editNotice, removeNotice } from "../controllers/extraController.js";

const router = Router();
router.use(protect);

router.get("/", listNotices);
router.post("/", authorize("admin"), addNotice);
router.put("/:id", authorize("admin"), editNotice);
router.delete("/:id", authorize("admin"), removeNotice);

export default router;
