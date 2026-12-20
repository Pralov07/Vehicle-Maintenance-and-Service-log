import { AppError } from "./AppError.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// The three roles from the AutoLog proposal
export const ROLES = ["owner", "garage", "admin"];
export const USER_STATUSES = ["active", "pending", "suspended"];

// ---------- small helpers ----------
const isBlank = (v) => typeof v !== "string" || !v.trim();
const isEmpty = (v) => v === undefined || v === null || v === "";

function isValidDate(v) {
  if (typeof v !== "string" || !DATE_REGEX.test(v)) return false;
  const d = new Date(v);
  // Reject impossible dates such as 2026-02-31
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

const isNonNegative = (v) => !isEmpty(v) && Number.isFinite(Number(v)) && Number(v) >= 0;
const isNonNegativeInt = (v) => isNonNegative(v) && Number.isInteger(Number(v));

// Turns "12.5", 12.5, "" or undefined into a number (with a fallback)
export function num(value, fallback = 0) {
  return isEmpty(value) ? fallback : Number(value);
}

// Reads an id from the URL (/vehicles/:id). Throws 400 if it is not a positive integer.
export function parseId(value, label = "id") {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return id;
}

// Reads ?from=YYYY-MM-DD&to=YYYY-MM-DD (both optional)
export function parseDateRange(query) {
  const { from, to } = query ?? {};
  if (!isEmpty(from) && !isValidDate(from)) throw new AppError("'from' must be YYYY-MM-DD", 400);
  if (!isEmpty(to) && !isValidDate(to)) throw new AppError("'to' must be YYYY-MM-DD", 400);
  if (from && to && from > to) throw new AppError("'from' cannot be after 'to'", 400);
  return { from: from || null, to: to || null };
}

// ---------- AUTH ----------
// Every validate* function returns an error message string, or null if valid.
export function validateRegister(body) {
  const { name, email, password, confirmPassword, role } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  if (name.trim().length < 2) return "Name must be at least 2 characters";
  if (name.trim().length > 100) return "Name must be at most 100 characters";
  if (!EMAIL_REGEX.test(email.trim())) return "Email is not valid";
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 72) return "Password must be at most 72 characters"; // bcrypt limit
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number";
  }
  if (password !== confirmPassword) return "Passwords do not match";
  // Only owners can sign up. The garage and admin logins are fixed (see seedData.js).
  if (role !== undefined && role !== "owner") return "Only owner accounts can be registered";
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  return null;
}

// ---------- VEHICLES ----------
// isUpdate = true  -> only the fields that are present are checked
export function validateVehicle(body, isUpdate = false) {
  const b = body ?? {};
  const required = ["make", "model", "licensePlate"];

  if (!isUpdate) {
    for (const f of required) if (isBlank(b[f])) return `${f} is required`;
  }
  for (const f of required) {
    if (b[f] !== undefined && isBlank(b[f])) return `${f} cannot be empty`;
  }
  if (!isEmpty(b.year)) {
    const y = Number(b.year);
    if (!Number.isInteger(y) || y < 1900 || y > new Date().getFullYear() + 1) {
      return "Year is not valid";
    }
  }
  if (!isEmpty(b.mileage) && !isNonNegativeInt(b.mileage)) {
    return "Mileage must be a whole number of 0 or more";
  }
  return null;
}

// ---------- SERVICE LOGS ----------
export function validateServiceLog(body, isUpdate = false) {
  const b = body ?? {};
  if (!isUpdate) {
    if (isEmpty(b.vehicleId)) return "vehicleId is required";
  }
  if (isBlank(b.task)) return "Task is required";
  if (!isEmpty(b.serviceDate) && !isValidDate(b.serviceDate)) return "serviceDate must be YYYY-MM-DD";
  if (!isEmpty(b.cost) && !isNonNegative(b.cost)) return "Cost must be 0 or more";
  if (!isEmpty(b.partsCost) && !isNonNegative(b.partsCost)) return "Parts cost must be 0 or more";
  if (!isEmpty(b.laborHours) && !isNonNegative(b.laborHours)) return "Labor hours must be 0 or more";
  if (!isEmpty(b.mileage) && !isNonNegativeInt(b.mileage)) return "Mileage must be a whole number of 0 or more";
  return null;
}

// ---------- REMINDERS ----------
export function validateReminder(body) {
  const b = body ?? {};
  if (isEmpty(b.vehicleId)) return "vehicleId is required";
  if (isBlank(b.task)) return "Task is required";
  if (isEmpty(b.dueDate) && isEmpty(b.dueMileage)) return "Give a due date or a due mileage";
  if (!isEmpty(b.dueDate) && !isValidDate(b.dueDate)) return "dueDate must be YYYY-MM-DD";
  if (!isEmpty(b.dueMileage) && !isNonNegativeInt(b.dueMileage)) return "dueMileage must be a whole number";
  return null;
}

// ---------- GARAGE JOB CARDS ----------
export function validateJob(body, isUpdate = false) {
  const b = body ?? {};
  if (!isUpdate) {
    if (isEmpty(b.vehicleId)) return "vehicleId is required";
    if (isBlank(b.task)) return "Task is required";
  } else if (b.task !== undefined && isBlank(b.task)) {
    return "Task cannot be empty";
  }
  if (!isEmpty(b.laborHours) && !isNonNegative(b.laborHours)) return "Labor hours must be 0 or more";
  if (!isEmpty(b.laborCost) && !isNonNegative(b.laborCost)) return "Labor cost must be 0 or more";
  if (!isEmpty(b.partsCost) && !isNonNegative(b.partsCost)) return "Parts cost must be 0 or more";
  return null;
}

// ---------- ESTIMATES / INVOICES ----------
// items = [{ description: "Brake pads (Labor 2 h)", amount: 1000 }, ...]
export function validateEstimate(body) {
  const b = body ?? {};
  if (isEmpty(b.vehicleId)) return "vehicleId is required";
  if (!Array.isArray(b.items) || b.items.length === 0) return "Add at least one item";
  if (b.items.length > 50) return "An estimate can have at most 50 items";
  for (const item of b.items) {
    if (isBlank(item?.description)) return "Every item needs a description";
    if (!isNonNegative(item?.amount)) return "Every item needs an amount of 0 or more";
  }
  if (!isEmpty(b.discount) && !isNonNegative(b.discount)) return "Discount must be 0 or more";
  return null;
}

// ---------- CATEGORIES ----------
export function validateCategoryName(name) {
  if (isBlank(name)) return "Category name is required";
  if (name.trim().length > 50) return "Category name must be at most 50 characters";
  return null;
}
