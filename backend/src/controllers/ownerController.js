import { AppError } from "../utils/AppError.js";
import {
  parseId,
  parseDateRange,
  num,
  validateVehicle,
  validateServiceLog,
  validateReminder,
} from "../utils/validator.js";
import { toCsv, today } from "../utils/format.js";
import {
  listByOwner,
  findOwnedVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from "../models/vehicleModel.js";
import {
  listForOwner,
  findOwnedLog,
  createLog,
  updateLog,
  deleteLog,
} from "../models/serviceLogModel.js";
import {
  listPendingByOwner,
  findOwnedReminder,
  createReminder,
  setReminderStatus,
} from "../models/reminderModel.js";
import { listActiveForOwner } from "../models/jobModel.js";
import { listCategories as getCategories } from "../models/categoryModel.js";
import { createExportRecord } from "../models/exportModel.js";
import { ownerDashboard } from "../models/statsModel.js";

// Turns "" / undefined into null so the database stores NULL instead of an empty string
const clean = (value) => {
  if (typeof value === "string") return value.trim() || null;
  return value ?? null;
};

// ================= DASHBOARD =================
// GET /api/owner/dashboard -> totals, spending per vehicle, monthly spending
export async function getDashboard(req, res) {
  res.json(await ownerDashboard(req.user.id));
}

// GET /api/owner/categories -> for the category dropdown / filter
export async function listCategories(req, res) {
  res.json({ categories: await getCategories() });
}

// ================= MY GARAGE: VEHICLES =================
// GET /api/owner/vehicles
export async function listVehicles(req, res) {
  res.json({ vehicles: await listByOwner(req.user.id) });
}

// POST /api/owner/vehicles   { make, model, year?, vin?, licensePlate, mileage? }
export async function addVehicle(req, res) {
  const error = validateVehicle(req.body);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  const vehicle = await createVehicle(req.user.id, {
    make: b.make.trim(),
    model: b.model.trim(),
    year: b.year ? Number(b.year) : null,
    vin: clean(b.vin),
    licensePlate: b.licensePlate.trim().toUpperCase(),
    mileage: num(b.mileage, 0),
  });
  res.status(201).json({ message: "Vehicle added", vehicle });
}

// PUT /api/owner/vehicles/:id   ("Update mileage & details" - any field is optional)
export async function editVehicle(req, res) {
  const id = parseId(req.params.id);
  const error = validateVehicle(req.body, true);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  const vehicle = await updateVehicle(id, req.user.id, {
    make: clean(b.make),
    model: clean(b.model),
    year: b.year ? Number(b.year) : null,
    vin: clean(b.vin),
    licensePlate: b.licensePlate ? b.licensePlate.trim().toUpperCase() : null,
    mileage: b.mileage === undefined || b.mileage === "" ? null : Number(b.mileage),
  });
  if (!vehicle) throw new AppError("Vehicle not found", 404);
  res.json({ message: "Vehicle updated", vehicle });
}

// DELETE /api/owner/vehicles/:id ("Remove vehicle"; its logs are removed too)
export async function removeVehicle(req, res) {
  const id = parseId(req.params.id);
  const deleted = await deleteVehicle(id, req.user.id);
  if (!deleted) throw new AppError("Vehicle not found", 404);
  res.json({ message: "Vehicle removed" });
}

// ================= SERVICE LOG (CRUD + search/filter) =================
// GET /api/owner/logs?vehicleId=&categoryId=&q=brakes&from=&to=
export async function listLogs(req, res) {
  const { vehicleId, categoryId, q } = req.query;
  const { from, to } = parseDateRange(req.query);

  const logs = await listForOwner(req.user.id, {
    vehicleId: vehicleId ? parseId(vehicleId, "vehicleId") : null,
    categoryId: categoryId ? parseId(categoryId, "categoryId") : null,
    q: typeof q === "string" && q.trim() ? q.trim() : null,
    from,
    to,
  });
  // "3 entries · Total 9,500" line in the prototype
  const total = logs.reduce((sum, l) => sum + l.cost, 0);
  res.json({ count: logs.length, total, logs });
}

// POST /api/owner/logs   (owner logs a DIY / past service entry)
export async function addLog(req, res) {
  const error = validateServiceLog(req.body);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  // The vehicle must belong to this owner
  const vehicle = await findOwnedVehicle(parseId(b.vehicleId, "vehicleId"), req.user.id);
  if (!vehicle) throw new AppError("Vehicle not found", 404);

  const log = await createLog({
    vehicleId: vehicle.id,
    garageId: null, // created by the owner, not a garage
    categoryId: b.categoryId ? parseId(b.categoryId, "categoryId") : null,
    task: b.task.trim(),
    serviceDate: clean(b.serviceDate),
    cost: num(b.cost),
    mileage: b.mileage === undefined || b.mileage === "" ? null : Number(b.mileage),
    partsCost: num(b.partsCost),
    laborHours: num(b.laborHours),
    notes: clean(b.notes),
  });
  res.status(201).json({ message: "Service entry added", log });
}

// PUT /api/owner/logs/:id
export async function editLog(req, res) {
  const id = parseId(req.params.id);
  const error = validateServiceLog(req.body, true);
  if (error) throw new AppError(error, 400);

  if (!(await findOwnedLog(id, req.user.id))) throw new AppError("Service entry not found", 404);

  const b = req.body;
  const log = await updateLog(id, {
    categoryId: b.categoryId ? parseId(b.categoryId, "categoryId") : null,
    task: b.task.trim(),
    serviceDate: clean(b.serviceDate),
    cost: num(b.cost),
    mileage: b.mileage === undefined || b.mileage === "" ? null : Number(b.mileage),
    partsCost: num(b.partsCost),
    laborHours: num(b.laborHours),
    notes: clean(b.notes),
  });
  res.json({ message: "Service entry updated", log });
}

// DELETE /api/owner/logs/:id
export async function removeLog(req, res) {
  const id = parseId(req.params.id);
  if (!(await findOwnedLog(id, req.user.id))) throw new AppError("Service entry not found", 404);
  await deleteLog(id);
  res.json({ message: "Service entry deleted" });
}

// ================= REMINDERS & LIVE REPAIR STATUS =================
// GET /api/owner/reminders
export async function listReminders(req, res) {
  res.json({ reminders: await listPendingByOwner(req.user.id) });
}

// POST /api/owner/reminders   { vehicleId, task, dueDate? , dueMileage? }
export async function addReminder(req, res) {
  const error = validateReminder(req.body);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  const vehicle = await findOwnedVehicle(parseId(b.vehicleId, "vehicleId"), req.user.id);
  if (!vehicle) throw new AppError("Vehicle not found", 404);

  const reminder = await createReminder(req.user.id, {
    vehicleId: vehicle.id,
    task: b.task.trim(),
    dueDate: clean(b.dueDate),
    dueMileage: b.dueMileage === undefined || b.dueMileage === "" ? null : Number(b.dueMileage),
  });
  res.status(201).json({ message: "Reminder added", reminder });
}

// PATCH /api/owner/reminders/:id/done   ("Mark done and log it")
// optional body: { logIt: true, cost?, categoryId?, mileage? } -> also writes a service-log entry
export async function completeReminder(req, res) {
  const id = parseId(req.params.id);
  const reminder = await findOwnedReminder(id, req.user.id);
  if (!reminder) throw new AppError("Reminder not found", 404);

  await setReminderStatus(id, "done");

  let log = null;
  if (req.body?.logIt) {
    log = await createLog({
      vehicleId: reminder.vehicle_id,
      garageId: null,
      categoryId: req.body.categoryId ? parseId(req.body.categoryId, "categoryId") : null,
      task: reminder.task,
      serviceDate: null, // today
      cost: num(req.body.cost),
      mileage: req.body.mileage ? Number(req.body.mileage) : null,
      partsCost: 0,
      laborHours: 0,
      notes: "Logged from a maintenance reminder",
    });
  }
  res.json({ message: "Reminder marked as done", log });
}

// DELETE /api/owner/reminders/:id   ("Dismiss")
export async function dismissReminder(req, res) {
  const id = parseId(req.params.id);
  if (!(await findOwnedReminder(id, req.user.id))) throw new AppError("Reminder not found", 404);
  await setReminderStatus(id, "dismissed");
  res.json({ message: "Reminder dismissed" });
}

// GET /api/owner/jobs -> live status of repairs happening in garages right now
export async function listActiveJobs(req, res) {
  res.json({ jobs: await listActiveForOwner(req.user.id) });
}

// ================= EXPORT & PRINT =================
// GET /api/owner/export?vehicleId=&from=&to=   -> JSON preview shown on screen
export async function previewExport(req, res) {
  const logs = await loadExportRows(req);
  res.json({ count: logs.length, total: logs.reduce((s, l) => s + l.cost, 0), logs });
}

// GET /api/owner/export/csv?vehicleId=&from=&to=   -> downloads the CSV file
export async function downloadCsv(req, res) {
  const logs = await loadExportRows(req);

  const csv = toCsv(logs, [
    { header: "Date", value: (l) => l.service_date },
    { header: "Vehicle", value: (l) => `${l.make} ${l.model}` },
    { header: "Plate", value: (l) => l.license_plate },
    { header: "Task", value: (l) => l.task },
    { header: "Category", value: (l) => l.category },
    { header: "Cost", value: (l) => l.cost },
    { header: "Mileage", value: (l) => l.mileage },
    { header: "Notes", value: (l) => l.notes },
  ]);

  const fileName = `autolog-history-${today()}.csv`;
  // Record the download so admins can see it in "Export Records"
  await createExportRecord(req.user.id, req.user.email, fileName, "CSV");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(csv);
}

// Shared by the preview and the CSV download
async function loadExportRows(req) {
  const { from, to } = parseDateRange(req.query);
  const vehicleId = req.query.vehicleId ? parseId(req.query.vehicleId, "vehicleId") : null;
  return listForOwner(req.user.id, { vehicleId, from, to });
}
