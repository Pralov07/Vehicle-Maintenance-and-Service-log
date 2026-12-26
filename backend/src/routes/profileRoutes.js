import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { changeAvatar, editProfile } from "../controllers/extraController.js";

const router = Router();

router.put("/", protect, editProfile);
router.put("/avatar", protect, uploadAvatar, checkFileSignature, changeAvatar);

export default router;
