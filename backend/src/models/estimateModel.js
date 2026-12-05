import pool from "../config/db.js";

// Itemised estimates. When the work is finished the garage marks an estimate
// 'completed' and it becomes a printable receipt (INV-<id>).
export async function createEstimatesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS estimates (
      id SERIAL PRIMARY KEY,
      garage_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      items JSONB NOT NULL DEFAULT '[]',
      discount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
      total NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (total >= 0),
      status VARCHAR(20) NOT NULL DEFAULT 'open'
        CHECK (status IN ('open', 'completed')),
      estimate_date DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

const BASE_SELECT = `
  SELECT e.id, 'INV-' || e.id AS receipt_no, e.estimate_date, e.status, e.items,
         jsonb_array_length(e.items) AS item_count, e.discount, e.total, e.vehicle_id,
         v.make, v.model, v.license_plate,
         o.name AS customer_name, g.name AS garage_name,
         COALESCE(g.shop_name, g.name) AS shop_name
  FROM estimates e
  JOIN vehicles v ON v.id = e.vehicle_id
  JOIN users o ON o.id = v.owner_id
  JOIN users g ON g.id = e.garage_id
`;

export async function getEstimateById(id) {
  const result = await pool.query(`${BASE_SELECT} WHERE e.id = $1`, [id]);
  return result.rows[0];
}

export async function findEstimateForGarage(id, garageId) {
  const result = await pool.query(
    `${BASE_SELECT} WHERE e.id = $1 AND e.garage_id = $2`,
    [id, garageId],
  );
  return result.rows[0];
}

// filters: status ('open' | 'completed'), vehicleId, from, to
export async function listForGarage(garageId, filters = {}) {
  const { status, vehicleId, from, to } = filters;
  const params = [garageId];
  const where = ["e.garage_id = $1"];

  if (status) {
    params.push(status);
    where.push(`e.status = $${params.length}`);
  }
  if (vehicleId) {
    params.push(vehicleId);
    where.push(`e.vehicle_id = $${params.length}`);
  }
  if (from) {
    params.push(from);
    where.push(`e.estimate_date >= $${params.length}`);
  }
  if (to) {
    params.push(to);
    where.push(`e.estimate_date <= $${params.length}`);
  }

  const result = await pool.query(
    `${BASE_SELECT} WHERE ${where.join(" AND ")} ORDER BY e.estimate_date DESC, e.id DESC`,
    params,
  );
  return result.rows;
}

export async function createEstimate(garageId, e) {
  const result = await pool.query(
    `INSERT INTO estimates (garage_id, vehicle_id, items, discount, total)
     VALUES ($1, $2, $3::jsonb, $4, $5) RETURNING id`,
    [garageId, e.vehicleId, JSON.stringify(e.items), e.discount, e.total],
  );
  return getEstimateById(result.rows[0].id);
}

export async function markCompleted(id) {
  await pool.query("UPDATE estimates SET status = 'completed' WHERE id = $1", [id]);
  return getEstimateById(id);
}

export async function deleteEstimate(id, garageId) {
  const result = await pool.query(
    "DELETE FROM estimates WHERE id = $1 AND garage_id = $2",
    [id, garageId],
  );
  return result.rowCount > 0;
}
