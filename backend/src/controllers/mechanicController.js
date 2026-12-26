import { query } from "../models/extraModel.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/validator.js";

export async function listMechanics(req, res) {
  res.json({ mechanics: await query("SELECT id, name FROM mechanics WHERE garage_id = $1 ORDER BY name", [req.user.id]) });
}
export async function addMechanic(req, res) {
  const name = String(req.body?.name ?? "").trim();
  if (!name || name.length > 100) throw new AppError("Mechanic name is required (up to 100 characters)", 400);
  const rows = await query("INSERT INTO mechanics (garage_id, name) VALUES ($1, $2) RETURNING id, name", [req.user.id, name]);
  res.status(201).json({ mechanic: rows[0] });
}
export async function removeMechanic(req, res) {
  const rows = await query("DELETE FROM mechanics WHERE id = $1 AND garage_id = $2 RETURNING id", [parseId(req.params.id), req.user.id]);
  if (!rows[0]) throw new AppError("Mechanic not found", 404);
  res.json({ message: "Mechanic removed" });
}
