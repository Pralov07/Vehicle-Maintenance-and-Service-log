import pool from "../config/db.js";

export async function createServiceLogsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS service_logs (
      id SERIAL PRIMARY KEY,
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      garage_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      category_id INTEGER REFERENCES service_categories(id) ON DELETE SET NULL,
      task VARCHAR(150) NOT NULL,
      service_date DATE NOT NULL DEFAULT CURRENT_DATE,
      cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (cost >= 0),
      mileage INTEGER,
      parts_cost NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (parts_cost >= 0),
      labor_hours NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (labor_hours >= 0),
      notes TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

// One SELECT reused everywhere: the log + category name + vehicle details
const BASE_SELECT = `
  SELECT l.id, l.vehicle_id, l.garage_id, l.category_id, l.task, l.service_date,
         l.cost, l.mileage, l.parts_cost, l.labor_hours, l.notes,
         c.name AS category, v.make, v.model, v.license_plate
  FROM service_logs l
  JOIN vehicles v ON v.id = l.vehicle_id
  LEFT JOIN service_categories c ON c.id = l.category_id
`;

export async function getLogById(id) {
  const result = await pool.query(`${BASE_SELECT} WHERE l.id = $1`, [id]);
  return result.rows[0];
}

// All logs of one owner, with optional filters (also used by the CSV export):
//   vehicleId, categoryId, q (keyword in task / notes / category), from, to
export async function listForOwner(ownerId, filters = {}) {
  const { vehicleId, categoryId, q, from, to } = filters;
  const params = [ownerId];
  const where = ["v.owner_id = $1"];

  if (vehicleId) {
    params.push(vehicleId);
    where.push(`l.vehicle_id = $${params.length}`);
  }
  if (categoryId) {
    params.push(categoryId);
    where.push(`l.category_id = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    const n = params.length;
    where.push(`(l.task ILIKE $${n} OR COALESCE(l.notes, '') ILIKE $${n} OR COALESCE(c.name, '') ILIKE $${n})`);
  }
  if (from) {
    params.push(from);
    where.push(`l.service_date >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    where.push(`l.service_date <= $${params.length}`);
  }

  const result = await pool.query(
    `${BASE_SELECT} WHERE ${where.join(" AND ")} ORDER BY l.service_date DESC, l.id DESC`,
    params,
  );
  return result.rows;
}

// Full repair history of one vehicle (garage view)
export async function listForVehicle(vehicleId) {
  const result = await pool.query(
    `${BASE_SELECT} WHERE l.vehicle_id = $1 ORDER BY l.service_date DESC, l.id DESC`,
    [vehicleId],
  );
  return result.rows;
}

// Checks that a log belongs to one of the owner's vehicles
export async function findOwnedLog(id, ownerId) {
  const result = await pool.query(
    `SELECT l.id FROM service_logs l
     JOIN vehicles v ON v.id = l.vehicle_id
     WHERE l.id = $1 AND v.owner_id = $2`,
    [id, ownerId],
  );
  return result.rows[0];
}

export async function createLog(d) {
  const result = await pool.query(
    `INSERT INTO service_logs
       (vehicle_id, garage_id, category_id, task, service_date, cost, mileage, parts_cost, labor_hours, notes)
     VALUES ($1, $2, $3, $4, COALESCE($5::date, CURRENT_DATE), $6, $7, $8, $9, $10)
     RETURNING id`,
    [d.vehicleId, d.garageId, d.categoryId, d.task, d.serviceDate, d.cost, d.mileage, d.partsCost, d.laborHours, d.notes],
  );
  return getLogById(result.rows[0].id);
}

// Full replace of the editable fields (the vehicle of a log never changes)
export async function updateLog(id, d) {
  await pool.query(
    `UPDATE service_logs SET
       category_id = $2, task = $3, service_date = COALESCE($4::date, service_date),
       cost = $5, mileage = $6, parts_cost = $7, labor_hours = $8, notes = $9
     WHERE id = $1`,
    [id, d.categoryId, d.task, d.serviceDate, d.cost, d.mileage, d.partsCost, d.laborHours, d.notes],
  );
  return getLogById(id);
}

export async function deleteLog(id) {
  const result = await pool.query("DELETE FROM service_logs WHERE id = $1", [id]);
  return result.rowCount > 0;
}
