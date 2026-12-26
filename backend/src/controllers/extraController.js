import { getFixedGarage } from "../data/seedData.js";
import { query } from "../models/extraModel.js";
import { setAvatar, updateProfile } from "../models/userModel.js";
import { AppError } from "../utils/AppError.js";
import { removeUpload, uploadPath } from "../utils/files.js";
import { parseId } from "../utils/validator.js";

function text(value, label, max) {
  const clean = String(value ?? "").trim();
  if (!clean || clean.length > max) throw new AppError(`${label} is required (up to ${max} characters)`, 400);
  return clean;
}
function found(rows) {
  if (!rows[0]) throw new AppError("Not found", 404);
  return rows[0];
}
function id(req) {
  const value = parseId(req.params.id);
  if (!value) throw new AppError("Invalid id", 400);
  return value;
}

export async function changeAvatar(req, res) {
  if (!req.file) throw new AppError("Choose a picture", 400);
  const url = `/api/uploads/avatars/${req.file.filename}`;
  await setAvatar(req.user.id, url);
  if (req.user.avatar_url) await removeUpload(req.user.avatar_url.replace("/api/uploads/", ""));
  res.json({ message: "Picture updated", avatar_url: url });
}

const DOC = "id, title, expires_on";
export async function listDocuments(req, res) {
  res.json({ items: await query(`SELECT ${DOC} FROM documents WHERE user_id = $1 ORDER BY id DESC`, [req.user.id]) });
}
export async function addDocument(req, res) {
  if (!req.file) throw new AppError("Attach a PDF or image", 400);
  try {
    const rows = await query(
      `INSERT INTO documents (user_id, title, expires_on, file_name) VALUES ($1, $2, $3, $4) RETURNING ${DOC}`,
      [req.user.id, text(req.body.title, "Title", 120), req.body.expires_on || null, req.file.filename]);
    res.status(201).json({ item: rows[0] });
  } catch (error) {
    await removeUpload(`documents/${req.file.filename}`);
    throw error;
  }
}
export async function editDocument(req, res) {
  const rows = await query(
    `UPDATE documents SET title = $3, expires_on = $4 WHERE id = $1 AND user_id = $2 RETURNING ${DOC}`,
    [id(req), req.user.id, text(req.body?.title, "Title", 120), req.body.expires_on || null]);
  res.json({ item: found(rows) });
}
export async function removeDocument(req, res) {
  const row = found(await query("DELETE FROM documents WHERE id = $1 AND user_id = $2 RETURNING file_name", [id(req), req.user.id]));
  await removeUpload(`documents/${row.file_name}`);
  res.json({ message: "Deleted" });
}
export async function openDocument(req, res) {
  const row = found(await query("SELECT file_name FROM documents WHERE id = $1 AND user_id = $2", [id(req), req.user.id]));
  res.sendFile(uploadPath(`documents/${row.file_name}`));
}

export async function listNotices(req, res) {
  res.json({ items: await query("SELECT * FROM notices ORDER BY id DESC") });
}
const notice = (body) => [text(body?.title, "Title", 120), text(body?.body, "Message", 1000)];
export async function addNotice(req, res) {
  const rows = await query("INSERT INTO notices (title, body) VALUES ($1, $2) RETURNING *", notice(req.body));
  res.status(201).json({ item: rows[0] });
}
export async function editNotice(req, res) {
  const rows = await query("UPDATE notices SET title = $2, body = $3 WHERE id = $1 RETURNING *", [id(req), ...notice(req.body)]);
  res.json({ item: found(rows) });
}
export async function removeNotice(req, res) {
  found(await query("DELETE FROM notices WHERE id = $1 RETURNING id", [id(req)]));
  res.json({ message: "Deleted" });
}

export async function editProfile(req, res) {
  // Admin and garage names and emails come from .env, so only their phone can change
  const fixed = req.user.role === "admin" || req.user.email === getFixedGarage().email.toLowerCase();
  const name = fixed ? req.user.name : text(req.body?.name, "Name", 100);
  const email = fixed ? req.user.email : text(req.body?.email, "Email", 255).toLowerCase();
  const phone = String(req.body?.phone ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError("Enter a valid email", 400);
  if (phone && !/^\+?[0-9 -]{7,20}$/.test(phone)) throw new AppError("Enter a valid phone number", 400);
  res.json({ message: "Profile saved", user: await updateProfile(req.user.id, { name, email, phone: phone || null }) });
}
