import { AppError } from "../utils/AppError.js";
import { parseId, USER_STATUSES, validateCategoryName } from "../utils/validator.js";
import { listUsers, updateStatus, updateRole, deleteUser } from "../models/userModel.js";
import {
  listCategories as getCategories,
  createCategory,
  renameCategory,
  deleteCategory,
  categoryNameExists,
} from "../models/categoryModel.js";
import {
  listExportRecords,
  deleteExportRecord,
  deleteOlderThan,
} from "../models/exportModel.js";
import { platformStats } from "../models/statsModel.js";

// Admins cannot lock themselves out or delete themselves by accident
function assertNotSelf(req, id, action) {
  if (id === req.user.id) {
    throw new AppError(`You cannot ${action} your own account`, 400);
  }
}

// ================= PLATFORM ANALYTICS =================
// GET /api/admin/stats -> users, garages, admins, vehicles, entries, spending, billing, active jobs
export async function getStats(req, res) {
  res.json(await platformStats());
}

// ================= USER MANAGEMENT =================
// GET /api/admin/users
export async function getUsers(req, res) {
  res.json({ users: await listUsers() });
}

// PATCH /api/admin/users/:id/status   body: { status: "active" | "pending" | "suspended" }
// "Approve" a garage  => status "active"      "Suspend" => status "suspended"
export async function changeUserStatus(req, res) {
  const id = parseId(req.params.id);
  const { status } = req.body ?? {};
  if (!USER_STATUSES.includes(status)) {
    throw new AppError("Status must be active, pending or suspended", 400);
  }
  assertNotSelf(req, id, "change the status of");

  const user = await updateStatus(id, status);
  if (!user) throw new AppError("User not found", 404);
  res.json({ message: `User is now ${status}`, user });
}

// PATCH /api/admin/users/:id/make-admin
export async function makeAdmin(req, res) {
  const user = await updateRole(parseId(req.params.id), "admin");
  if (!user) throw new AppError("User not found", 404);
  res.json({ message: "User is now an admin", user });
}

// DELETE /api/admin/users/:id
export async function removeUser(req, res) {
  const id = parseId(req.params.id);
  assertNotSelf(req, id, "delete");
  if (!(await deleteUser(id))) throw new AppError("User not found", 404);
  res.json({ message: "User deleted" });
}

// ================= SERVICE CATEGORIES =================
// GET /api/admin/categories
export async function listCategories(req, res) {
  res.json({ categories: await getCategories() });
}

// POST /api/admin/categories   { name }
export async function addCategory(req, res) {
  const error = validateCategoryName(req.body?.name);
  if (error) throw new AppError(error, 400);
  const name = req.body.name.trim();
  if (await categoryNameExists(name)) throw new AppError("Category already exists", 409);
  const category = await createCategory(name);
  res.status(201).json({ message: "Category added", category });
}

// PUT /api/admin/categories/:id   { name }   ("Save name")
export async function editCategory(req, res) {
  const error = validateCategoryName(req.body?.name);
  if (error) throw new AppError(error, 400);
  const id = parseId(req.params.id);
  const name = req.body.name.trim();
  if (await categoryNameExists(name, id)) throw new AppError("Category already exists", 409);
  const category = await renameCategory(id, name);
  if (!category) throw new AppError("Category not found", 404);
  res.json({ message: "Category renamed", category });
}

// DELETE /api/admin/categories/:id
export async function removeCategory(req, res) {
  if (!(await deleteCategory(parseId(req.params.id)))) {
    throw new AppError("Category not found", 404);
  }
  res.json({ message: "Category removed" });
}

// ================= EXPORT RECORDS =================
// GET /api/admin/exports
export async function listExports(req, res) {
  const records = await listExportRecords();
  res.json({ count: records.length, records });
}

// DELETE /api/admin/exports/:id
export async function removeExport(req, res) {
  if (!(await deleteExportRecord(parseId(req.params.id)))) {
    throw new AppError("Export record not found", 404);
  }
  res.json({ message: "Export record deleted" });
}

// DELETE /api/admin/exports?olderThanDays=30   ("Delete old records")
export async function removeOldExports(req, res) {
  const days = Number(req.query.olderThanDays);
  if (!Number.isInteger(days) || days < 0) {
    throw new AppError("olderThanDays must be a whole number of 0 or more", 400);
  }
  const deleted = await deleteOlderThan(days);
  res.json({ message: `${deleted} export record(s) deleted`, deleted });
}
