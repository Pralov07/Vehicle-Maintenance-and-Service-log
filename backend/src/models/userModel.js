import pool from "../config/db.js";

// Table for all three roles. 'status' drives the admin console:
//   active    -> can sign in
//   pending   -> new garage waiting for admin approval
//   suspended -> blocked by an admin
export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'owner'
        CHECK (role IN ('owner', 'garage', 'admin')),
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'pending', 'suspended')),
      shop_name VARCHAR(120),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT");
  await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)");
}

export async function setAvatar(id, url) {
  await pool.query("UPDATE users SET avatar_url = $2 WHERE id = $1", [id, url]);
}

// Columns that are safe to send to the browser (never password_hash)
const PUBLIC_COLUMNS = "id, name, email, role, status, shop_name, created_at, avatar_url, phone";

// Includes password_hash: ONLY used by login
export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function createUser(name, email, passwordHash, role, status, shopName) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, status, shop_name)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, status, shopName],
  );
  return result.rows[0];
}

export async function countUsers() {
  const result = await pool.query("SELECT COUNT(*) AS count FROM users");
  return result.rows[0].count;
}

// ---- admin console ----
export async function listUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`,
  );
  return result.rows;
}

export async function updateStatus(id, status) {
  const result = await pool.query(
    `UPDATE users SET status = $2 WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, status],
  );
  return result.rows[0];
}

export async function updateRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $2 WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, role],
  );
  return result.rows[0];
}

// Returns true if a row was deleted. Their vehicles/jobs are removed by ON DELETE CASCADE.
export async function deleteUser(id) {
  const result = await pool.query("DELETE FROM users WHERE id = $1", [id]);
  return result.rowCount > 0;
}

// Creates a fixed account (the admin or the garage), or resets it to the configured
// name / password / shop if it already exists, so the logins always match the .env file.
// Returns the user id.
export async function upsertFixedUser({ name, email, passwordHash, role, shopName = null }) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, status, shop_name)
     VALUES ($1, $2, $3, $4, 'active', $5)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role, status = 'active', shop_name = EXCLUDED.shop_name
     RETURNING id`,
    [name, email, passwordHash, role, shopName],
  );
  return result.rows[0].id;
}

// Garages no longer need approval, so release any that were waiting.
export async function activatePendingGarages() {
  const result = await pool.query(
    "UPDATE users SET status = 'active' WHERE role = 'garage' AND status = 'pending'",
  );
  return result.rowCount;
}

export async function updateProfile(id, { name, email, phone }) {
  const result = await pool.query(
    `UPDATE users SET name = $2, email = $3, phone = $4 WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id, name, email, phone],
  );
  return result.rows[0];
}
