import pool from "../config/db.js";

// Workshop job cards shown on the garage "Shop Progress Board"
// Status flow:  checked_in -> in_progress -> ready -> picked_up   (or void at any step before pickup)
export const JOB_TRANSITIONS = {
  checked_in: ["in_progress", "void"],
  in_progress: ["ready", "void"],
  ready: ["picked_up", "void"],
  picked_up: [],
  void: [],
};

export async function createJobsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id SERIAL PRIMARY KEY,
      vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
      garage_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      task VARCHAR(150) NOT NULL,
      mechanic VARCHAR(100),
      labor_hours NUMERIC(6,2) NOT NULL DEFAULT 0,
      labor_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
      parts_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
      status VARCHAR(20) NOT NULL DEFAULT 'checked_in'
        CHECK (status IN ('checked_in', 'in_progress', 'ready', 'picked_up', 'void')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

// Job + vehicle + customer + garage name, with the total worked out
const BASE_SELECT = `
  SELECT j.id, j.vehicle_id, j.garage_id, j.task, j.mechanic, j.labor_hours,
         j.labor_cost, j.parts_cost, (j.labor_cost + j.parts_cost) AS total_cost,
         j.status, j.created_at, j.updated_at,
         v.make, v.model, v.license_plate, o.name AS customer_name,
         COALESCE(g.shop_name, g.name) AS garage_name
  FROM jobs j
  JOIN vehicles v ON v.id = j.vehicle_id
  JOIN users o ON o.id = v.owner_id
  JOIN users g ON g.id = j.garage_id
`;

export async function getJobById(id) {
  const result = await pool.query(`${BASE_SELECT} WHERE j.id = $1`, [id]);
  return result.rows[0];
}

export async function findJobForGarage(id, garageId) {
  const result = await pool.query(
    `${BASE_SELECT} WHERE j.id = $1 AND j.garage_id = $2`,
    [id, garageId],
  );
  return result.rows[0];
}

export async function listByGarage(garageId) {
  const result = await pool.query(
    `${BASE_SELECT} WHERE j.garage_id = $1 ORDER BY j.updated_at DESC`,
    [garageId],
  );
  return result.rows;
}

// Jobs currently open on this owner's vehicles (live progress on the owner dashboard)
export async function listActiveForOwner(ownerId) {
  const result = await pool.query(
    `${BASE_SELECT}
     WHERE v.owner_id = $1 AND j.status IN ('checked_in', 'in_progress', 'ready')
     ORDER BY j.updated_at DESC`,
    [ownerId],
  );
  return result.rows;
}

export async function createJob(garageId, j) {
  const result = await pool.query(
    `INSERT INTO jobs (vehicle_id, garage_id, task, mechanic, labor_hours, labor_cost, parts_cost)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [j.vehicleId, garageId, j.task, j.mechanic, j.laborHours, j.laborCost, j.partsCost],
  );
  return getJobById(result.rows[0].id);
}

// null = keep the old value
export async function updateJob(id, j) {
  await pool.query(
    `UPDATE jobs SET
       task = COALESCE($2, task),
       mechanic = COALESCE($3, mechanic),
       labor_hours = COALESCE($4, labor_hours),
       labor_cost = COALESCE($5, labor_cost),
       parts_cost = COALESCE($6, parts_cost),
       updated_at = NOW()
     WHERE id = $1`,
    [id, j.task, j.mechanic, j.laborHours, j.laborCost, j.partsCost],
  );
  return getJobById(id);
}

export async function setJobStatus(id, status) {
  await pool.query(
    "UPDATE jobs SET status = $2, updated_at = NOW() WHERE id = $1",
    [id, status],
  );
  return getJobById(id);
}
