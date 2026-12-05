import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";

// protect: the request must come from a logged-in, active user.
// On success the user is available as req.user in every controller.
export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    throw new AppError("Please log in first", 401);
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError("Session expired, please log in again", 401);
  }

  // Load the CURRENT user from the database (role and status may have changed)
  const user = await findById(payload.id);
  if (!user) {
    throw new AppError("This account no longer exists", 401);
  }
  if (user.status === "pending") {
    throw new AppError("Your account is awaiting admin approval", 403);
  }
  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  req.user = user;
  next();
}

// authorize: only the listed roles may continue.
//   router.use(protect, authorize("owner"));
//   router.get("/x", protect, authorize("garage", "admin"), handler);
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };
}
