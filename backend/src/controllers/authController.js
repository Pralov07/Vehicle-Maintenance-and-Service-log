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
// body: { name, email, password, confirmPassword }   role is "owner" or "garage"
export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  // Only these two can be chosen; anything else becomes an owner, so nobody can sign up as admin
  const role = req.body.role === "garage" ? "garage" : "owner";
  const shopName = role === "garage" ? String(req.body.shopName ?? "").trim() : null;
  if (role === "garage" && (!shopName || shopName.length > 120)) {
    throw new AppError("Garage name is required (up to 120 characters)", 400);
  }

  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  // Owners and garages can sign in straight away (no admin approval needed).
  // Admin accounts cannot be registered: the admin login is fixed (see seedData.js).
  const status = "active";
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash, role, status, shopName);

  res.status(201).json({ message: "Registered successfully", user });
}

// POST /api/auth/login
// body: { email, password }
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

  // Password is correct, so it is safe to give specific feedback now.
  // The role is not chosen on the login page: it comes from the account itself.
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
      avatar_url: user.avatar_url,
      phone: user.phone,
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