import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import { createUser, findByEmail } from "../models/userModel.js";

// POST /api/auth/register
// body: { name, email, password, confirmPassword, role, shopName?, adminCode? }
export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const role = req.body.role;

  // Anyone can pick the "Admin" tab, so admin accounts need a secret code
  // that only the project owner knows (ADMIN_SIGNUP_CODE in .env).
  if (role === "admin") {
    const expected = process.env.ADMIN_SIGNUP_CODE;
    if (!expected || req.body.adminCode !== expected) {
      throw new AppError("Invalid admin signup code", 403);
    }
  }

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  // Garages start as 'pending' and must be approved by an admin (Figure 12).
  // Owners and admins are active immediately.
  const status = role === "garage" ? "pending" : "active";
  const shopName =
    role === "garage"
      ? (typeof req.body.shopName === "string" && req.body.shopName.trim()) || name
      : null;

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash, role, status, shopName);

  const message =
    status === "pending"
      ? "Registered. An admin must approve your garage before you can sign in."
      : "Registered successfully";
  res.status(201).json({ message, user });
}

// POST /api/auth/login
// body: { email, password, role }   (role = the tab the user clicked)
export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);

  // If the email does not exist we skip bcrypt, but give the same error
  // message as a wrong password so attackers cannot discover which emails exist.
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  // Password is correct, so it is safe to give specific feedback now
  if (user.role !== req.body.role) {
    throw new AppError(`This is not ${req.body.role === "admin" ? "an" : "a"} ${req.body.role} account`, 403);
  }
  if (user.status === "pending") {
    throw new AppError("Your garage account is awaiting admin approval", 403);
  }
  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  // Put the token in an httpOnly cookie (the browser sends it automatically)
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      shop_name: user.shop_name,
    },
  });
}

// POST /api/auth/logout  (deletes the cookie)
export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out" });
}

// GET /api/auth/me  (protect has already put the user in req.user)
// The frontend calls this on page load to know who is logged in and show the right pages.
export function me(req, res) {
  res.json({ user: req.user });
}
