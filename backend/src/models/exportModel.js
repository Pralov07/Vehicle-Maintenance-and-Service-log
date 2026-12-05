import pool from "../config/db.js";

// Audit log: every CSV / receipt file a user downloads is recorded here,
// and admins can review and clean it up ("Export Records" tab).
export async function createExportRecordsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS export_records (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      user_email VARCHAR(255) NOT NULL,
      file_name VARCHAR(200) NOT NULL,
      file_type VARCHAR(10) NOT NULL CHECK (file_type IN ('CSV', 'HTML')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createExportRecord(userId, userEmail, fileName, fileType) {
  const result = await pool.query(
    `INSERT INTO export_records (user_id, user_email, file_name, file_type)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, userEmail, fileName, fileType],
  );
  return result.rows[0];
}

export async function listExportRecords() {
  const result = await pool.query("SELECT * FROM export_records ORDER BY created_at DESC, id DESC");
  return result.rows;
}

export async function deleteExportRecord(id) {
  const result = await pool.query("DELETE FROM export_records WHERE id = $1", [id]);
  return result.rowCount > 0;
}

// Bulk cleanup: delete records older than N days. Returns how many were removed.
export async function deleteOlderThan(days) {
  const result = await pool.query(
    "DELETE FROM export_records WHERE created_at < NOW() - ($1 * INTERVAL '1 day')",
    [days],
  );
  return result.rowCount;
}
