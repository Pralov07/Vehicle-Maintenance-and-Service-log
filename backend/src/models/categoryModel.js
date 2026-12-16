import pool from "../config/db.js";

// Global service categories (Engine, Oil, Brakes...) managed by admins
export async function createCategoriesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS service_categories (
      id SERIAL PRIMARY KEY,
      name VARCHAR(50) UNIQUE NOT NULL
    )
  `);
}

export async function countCategories() {
  const result = await pool.query("SELECT COUNT(*) AS count FROM service_categories");
  return result.rows[0].count;
}

export async function listCategories() {
  const result = await pool.query("SELECT id, name FROM service_categories ORDER BY id");
  return result.rows;
}

export async function createCategory(name) {
  const result = await pool.query(
    "INSERT INTO service_categories (name) VALUES ($1) RETURNING id, name",
    [name],
  );
  return result.rows[0];
}

export async function renameCategory(id, name) {
  const result = await pool.query(
    "UPDATE service_categories SET name = $2 WHERE id = $1 RETURNING id, name",
    [id, name],
  );
  return result.rows[0];
}

// Service logs that used this category keep existing (category becomes empty)
export async function deleteCategory(id) {
  const result = await pool.query("DELETE FROM service_categories WHERE id = $1", [id]);
  return result.rowCount > 0;
}

// Case-insensitive duplicate check ("Brakes" and "brakes" count as the same name).
// exceptId lets a category keep its own name when it is renamed.
export async function categoryNameExists(name, exceptId = null) {
  const result = await pool.query(
    "SELECT 1 FROM service_categories WHERE LOWER(name) = LOWER($1) AND id <> COALESCE($2, 0)",
    [name, exceptId],
  );
  return result.rowCount > 0;
}
