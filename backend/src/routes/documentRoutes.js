import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { uploadDocument } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { listDocuments, addDocument, editDocument, removeDocument, openDocument } from "../controllers/extraController.js";

const router = Router();
router.use(protect, authorize("owner"));

router.get("/", listDocuments);
router.post("/", uploadDocument, checkFileSignature, addDocument);
router.put("/:id", editDocument);
router.delete("/:id", removeDocument);
router.get("/:id/file", openDocument);

export default router;
