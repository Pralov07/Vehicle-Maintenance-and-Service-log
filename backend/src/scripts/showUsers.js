import pool from "../config/db.js";

// Development helper: prints all users in the terminal. Run with:  npm run show-users
// (password hashes are intentionally not shown)
try {
  const result = await pool.query(
    "SELECT id, name, email, role, status, shop_name, created_at FROM users ORDER BY id",
  );
  console.table(result.rows);
} finally {
  await pool.end();
}
