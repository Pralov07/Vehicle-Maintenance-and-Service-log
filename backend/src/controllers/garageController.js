import { AppError } from "../utils/AppError.js";
import {
  parseId,
  parseDateRange,
  num,
  validateJob,
  validateEstimate,
} from "../utils/validator.js";
import { toCsv, escapeHtml, today } from "../utils/format.js";
import { searchVehicles, findVehicleById } from "../models/vehicleModel.js";
import { listForVehicle, createLog } from "../models/serviceLogModel.js";
import {
  JOB_TRANSITIONS,
  listByGarage,
  findJobForGarage,
  createJob,
  updateJob,
  setJobStatus,
} from "../models/jobModel.js";
import {
  listForGarage,
  findEstimateForGarage,
  createEstimate,
  markCompleted,
  deleteEstimate,
} from "../models/estimateModel.js";
import { listCategories as getCategories } from "../models/categoryModel.js";
import { createExportRecord } from "../models/exportModel.js";
import { garageStats } from "../models/statsModel.js";

const clean = (value) => {
  if (typeof value === "string") return value.trim() || null;
  return value ?? null;
};

// GET /api/garage/stats -> "Billed today / This month / Estimates" cards
export async function getStats(req, res) {
  res.json(await garageStats(req.user.id));
}

// GET /api/garage/categories
export async function listCategories(req, res) {
  res.json({ categories: await getCategories() });
}

// ================= CUSTOMER VEHICLES =================
// GET /api/garage/vehicles?plate=BA 1 PA   (empty = all vehicles)
export async function listVehicles(req, res) {
  const term = typeof req.query.plate === "string" ? req.query.plate.trim() : "";
  res.json({ vehicles: await searchVehicles(term) });
}

// GET /api/garage/vehicles/:id/history   ("Repair history")
export async function vehicleHistory(req, res) {
  const vehicle = await findVehicleById(parseId(req.params.id));
  if (!vehicle) throw new AppError("Vehicle not found", 404);
  res.json({ vehicle, logs: await listForVehicle(vehicle.id) });
}

// ================= SHOP PROGRESS BOARD (job cards) =================
// GET /api/garage/jobs
export async function listJobs(req, res) {
  res.json({ jobs: await listByGarage(req.user.id) });
}

// POST /api/garage/jobs   ("New job card")
// body: { vehicleId, task, mechanic?, laborHours?, laborCost?, partsCost? }
export async function addJob(req, res) {
  const error = validateJob(req.body);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  const vehicle = await findVehicleById(parseId(b.vehicleId, "vehicleId"));
  if (!vehicle) throw new AppError("Vehicle not found", 404);

  const job = await createJob(req.user.id, {
    vehicleId: vehicle.id,
    task: b.task.trim(),
    mechanic: clean(b.mechanic),
    laborHours: num(b.laborHours),
    laborCost: num(b.laborCost),
    partsCost: num(b.partsCost),
  });
  res.status(201).json({ message: "Job card created", job });
}

// PUT /api/garage/jobs/:id   (assign mechanic, change costs...)
export async function editJob(req, res) {
  const id = parseId(req.params.id);
  const error = validateJob(req.body, true);
  if (error) throw new AppError(error, 400);

  const existing = await findJobForGarage(id, req.user.id);
  if (!existing) throw new AppError("Job not found", 404);

  const b = req.body;
  const toNumberOrNull = (v) => (v === undefined || v === "" ? null : Number(v));
  const job = await updateJob(id, {
    task: clean(b.task),
    mechanic: clean(b.mechanic),
    laborHours: toNumberOrNull(b.laborHours),
    laborCost: toNumberOrNull(b.laborCost),
    partsCost: toNumberOrNull(b.partsCost),
  });
  res.json({ message: "Job updated", job });
}

// PATCH /api/garage/jobs/:id/status   body: { status, categoryId? }
// "Move to In progress", "Move to Ready", "Customer picked up", "Void"
export async function changeJobStatus(req, res) {
  const id = parseId(req.params.id);
  const { status } = req.body ?? {};

  const job = await findJobForGarage(id, req.user.id);
  if (!job) throw new AppError("Job not found", 404);

  // Only allow the next valid step in the workflow
  const allowed = JOB_TRANSITIONS[job.status] ?? [];
  if (!allowed.includes(status)) {
    throw new AppError(`Cannot move a job from '${job.status}' to '${status}'`, 400);
  }

  const updated = await setJobStatus(id, status);

  // When the customer collects the car, the finished job is written into the
  // vehicle's service history so the owner sees it in their Service Log.
  let log = null;
  if (status === "picked_up") {
    log = await createLog({
      vehicleId: job.vehicle_id,
      garageId: req.user.id,
      categoryId: req.body.categoryId ? parseId(req.body.categoryId, "categoryId") : null,
      task: job.task,
      serviceDate: null, // today
      cost: job.total_cost,
      mileage: null,
      partsCost: job.parts_cost,
      laborHours: job.labor_hours,
      notes: `Completed at ${job.garage_name}${job.mechanic ? ` (mechanic: ${job.mechanic})` : ""}`,
    });
  }
  res.json({ message: "Job status updated", job: updated, log });
}

// ================= ESTIMATES =================
// GET /api/garage/estimates   (open estimates only)
export async function listEstimates(req, res) {
  res.json({ estimates: await listForGarage(req.user.id, { status: "open" }) });
}

// GET /api/garage/estimates/:id   ("View & print")
export async function getEstimate(req, res) {
  const estimate = await findEstimateForGarage(parseId(req.params.id), req.user.id);
  if (!estimate) throw new AppError("Estimate not found", 404);
  res.json({ estimate });
}

// POST /api/garage/estimates
// body: { vehicleId, items: [{ description, amount }], discount? }
export async function addEstimate(req, res) {
  const error = validateEstimate(req.body);
  if (error) throw new AppError(error, 400);

  const b = req.body;
  const vehicle = await findVehicleById(parseId(b.vehicleId, "vehicleId"));
  if (!vehicle) throw new AppError("Vehicle not found", 404);

  const items = b.items.map((i) => ({
    description: i.description.trim(),
    amount: Number(i.amount),
  }));
  const discount = num(b.discount);
  // The total is ALWAYS calculated on the server, never trusted from the browser
  const subtotal = items.reduce((sum, i) => sum + i.amount, 0);
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);

  const estimate = await createEstimate(req.user.id, {
    vehicleId: vehicle.id,
    items,
    discount,
    total,
  });
  res.status(201).json({ message: "Estimate created", estimate });
}

// PATCH /api/garage/estimates/:id/complete   -> estimate becomes a receipt
export async function completeEstimate(req, res) {
  const id = parseId(req.params.id);
  const estimate = await findEstimateForGarage(id, req.user.id);
  if (!estimate) throw new AppError("Estimate not found", 404);
  res.json({ message: "Marked as completed", receipt: await markCompleted(id) });
}

// DELETE /api/garage/estimates/:id
export async function removeEstimate(req, res) {
  const deleted = await deleteEstimate(parseId(req.params.id), req.user.id);
  if (!deleted) throw new AppError("Estimate not found", 404);
  res.json({ message: "Estimate deleted" });
}

// ================= RECEIPTS & EXPORT =================
// GET /api/garage/receipts?vehicleId=&from=&to=   ("1 job · Billed 3,500")
export async function listReceipts(req, res) {
  const receipts = await loadReceipts(req);
  res.json({
    count: receipts.length,
    billed: receipts.reduce((sum, r) => sum + r.total, 0),
    receipts,
  });
}

// GET /api/garage/receipts/export   -> CSV of the filtered receipts
// (must be declared BEFORE /receipts/:id in the router)
export async function downloadReceiptsCsv(req, res) {
  const receipts = await loadReceipts(req);
  const csv = toCsv(receipts, [
    { header: "Date", value: (r) => r.estimate_date },
    { header: "Receipt", value: (r) => r.receipt_no },
    { header: "Customer", value: (r) => r.customer_name },
    { header: "Vehicle", value: (r) => `${r.make} ${r.model}` },
    { header: "Plate", value: (r) => r.license_plate },
    { header: "Total", value: (r) => r.total },
  ]);

  const fileName = `autolog-receipts-${today()}.csv`;
  await createExportRecord(req.user.id, req.user.email, fileName, "CSV");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(csv);
}

// GET /api/garage/receipts/:id/download   -> printable HTML receipt file
export async function downloadReceipt(req, res) {
  const receipt = await findEstimateForGarage(parseId(req.params.id), req.user.id);
  if (!receipt) throw new AppError("Receipt not found", 404);
  if (receipt.status !== "completed") {
    throw new AppError("Only completed jobs have a receipt", 400);
  }

  const fileName = `receipt-${receipt.receipt_no}.html`;
  await createExportRecord(req.user.id, req.user.email, fileName, "HTML");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(buildReceiptHtml(receipt));
}

// Shared filter for the receipt list and CSV export
async function loadReceipts(req) {
  const { from, to } = parseDateRange(req.query);
  const vehicleId = req.query.vehicleId ? parseId(req.query.vehicleId, "vehicleId") : null;
  return listForGarage(req.user.id, { status: "completed", vehicleId, from, to });
}

// Builds the standalone HTML page for one receipt.
// Every value is escaped so user-typed text cannot inject HTML/JavaScript.
function buildReceiptHtml(r) {
  const rows = r.items
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.description)}</td><td class="amt">${Number(i.amount).toFixed(2)}</td></tr>`,
    )
    .join("");
  const discountRow =
    r.discount > 0
      ? `<tr><td>Discount</td><td class="amt">-${r.discount.toFixed(2)}</td></tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Receipt ${escapeHtml(r.receipt_no)}</title>
<style>
  body { font-family: Arial, sans-serif; max-width: 640px; margin: 40px auto; color: #1f2937; }
  h1 { margin-bottom: 0; }
  .meta { color: #6b7280; font-size: 14px; margin-bottom: 20px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
  .amt { text-align: right; }
  .total td { font-weight: bold; font-size: 18px; border-bottom: none; }
</style>
</head>
<body>
  <h1>${escapeHtml(r.shop_name)}</h1>
  <p class="meta">Receipt ${escapeHtml(r.receipt_no)} · ${escapeHtml(r.estimate_date)}</p>
  <p>Customer: ${escapeHtml(r.customer_name)}<br>
     Vehicle: ${escapeHtml(r.make)} ${escapeHtml(r.model)} · ${escapeHtml(r.license_plate)}</p>
  <table>
    <thead><tr><th>Description</th><th class="amt">Amount</th></tr></thead>
    <tbody>
      ${rows}
      ${discountRow}
      <tr class="total"><td>Total</td><td class="amt">${r.total.toFixed(2)}</td></tr>
    </tbody>
  </table>
  <p class="meta">Thank you for choosing ${escapeHtml(r.shop_name)}.</p>
</body>
</html>`;
}
