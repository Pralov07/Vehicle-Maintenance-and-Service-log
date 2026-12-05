import pool from "../config/db.js";

// Maintenance reminders: due by date and/or by mileage (e.g. "Oil change at 6,200 km")
export async function createRemindersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reminders (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      task VARCHAR(150) NOT NULL,
      due_date DATE,
      due_mileage INTEGER,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'done', 'dismissed')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

// Only open reminders are listed. The browser decides "Due soon" / "Overdue"
// by comparing due_date / due_mileage with today and the vehicle's mileage.
export async function listPendingByOwner(ownerId) {
  const result = await pool.query(
    `SELECT r.*, v.make, v.model, v.license_plate, v.mileage AS vehicle_mileage
     FROM reminders r JOIN vehicles v ON v.id = r.vehicle_id
     WHERE r.owner_id = $1 AND r.status = 'pending'
     ORDER BY r.due_date NULLS LAST, r.id`,
    [ownerId],
  );
  return result.rows;
}

export async function findOwnedReminder(id, ownerId) {
  const result = await pool.query(
    "SELECT * FROM reminders WHERE id = $1 AND owner_id = $2",
    [id, ownerId],
  );
  return result.rows[0];
}

export async function createReminder(ownerId, r) {
  const result = await pool.query(
    `INSERT INTO reminders (owner_id, vehicle_id, task, due_date, due_mileage)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [ownerId, r.vehicleId, r.task, r.dueDate, r.dueMileage],
  );
  return result.rows[0];
}

export async function setReminderStatus(id, status) {
  const result = await pool.query(
    "UPDATE reminders SET status = $2 WHERE id = $1 RETURNING *",
    [id, status],
  );
  return result.rows[0];
}
