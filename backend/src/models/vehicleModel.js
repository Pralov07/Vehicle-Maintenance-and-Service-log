import pool from "../config/db.js";

export async function createVehiclesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id SERIAL PRIMARY KEY,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      make VARCHAR(50) NOT NULL,
      model VARCHAR(50) NOT NULL,
      year INTEGER,
      vin VARCHAR(30),
      license_plate VARCHAR(20) UNIQUE NOT NULL,
      mileage INTEGER NOT NULL DEFAULT 0 CHECK (mileage >= 0),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

// ---- owner side ----
export async function listByOwner(ownerId) {
  const result = await pool.query(
    "SELECT * FROM vehicles WHERE owner_id = $1 ORDER BY id",
    [ownerId],
  );
  return result.rows;
}

// Returns the vehicle ONLY if it belongs to this owner (prevents touching other people's cars)
export async function findOwnedVehicle(id, ownerId) {
  const result = await pool.query(
    "SELECT * FROM vehicles WHERE id = $1 AND owner_id = $2",
    [id, ownerId],
  );
  return result.rows[0];
}

export async function createVehicle(ownerId, v) {
  const result = await pool.query(
    `INSERT INTO vehicles (owner_id, make, model, year, vin, license_plate, mileage)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [ownerId, v.make, v.model, v.year, v.vin, v.licensePlate, v.mileage ?? 0],
  );
  return result.rows[0];
}

// COALESCE keeps the old value when the new one is null (partial updates,
// e.g. only "update mileage")
export async function updateVehicle(id, ownerId, v) {
  const result = await pool.query(
    `UPDATE vehicles SET
       make = COALESCE($3, make),
       model = COALESCE($4, model),
       year = COALESCE($5, year),
       vin = COALESCE($6, vin),
       license_plate = COALESCE($7, license_plate),
       mileage = COALESCE($8, mileage)
     WHERE id = $1 AND owner_id = $2
     RETURNING *`,
    [id, ownerId, v.make, v.model, v.year, v.vin, v.licensePlate, v.mileage],
  );
  return result.rows[0];
}

export async function deleteVehicle(id, ownerId) {
  const result = await pool.query(
    "DELETE FROM vehicles WHERE id = $1 AND owner_id = $2",
    [id, ownerId],
  );
  return result.rowCount > 0;
}

// ---- garage side ----
export async function findVehicleById(id) {
  const result = await pool.query(
    `SELECT v.*, u.name AS owner_name
     FROM vehicles v JOIN users u ON u.id = v.owner_id
     WHERE v.id = $1`,
    [id],
  );
  return result.rows[0];
}

// Garages search every customer vehicle by license plate or VIN (empty term = all)
export async function searchVehicles(term) {
  const result = await pool.query(
    `SELECT v.*, u.name AS owner_name
     FROM vehicles v JOIN users u ON u.id = v.owner_id
     WHERE v.license_plate ILIKE $1 OR COALESCE(v.vin, '') ILIKE $1
     ORDER BY v.id
     LIMIT 100`,
    [`%${term}%`],
  );
  return result.rows;
}
