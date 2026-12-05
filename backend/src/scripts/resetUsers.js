import pool from "../config/db.js";

// Development helper: wipes ALL AutoLog tables (users and everything that
// depends on them). Run with:  npm run reset-users
// Restart the server afterwards: tables, categories and demo accounts are recreated.
try {
  await pool.query(`
    DROP TABLE IF EXISTS
      export_records, estimates, jobs, reminders, service_logs,
      vehicles, service_categories, users
    CASCADE
  `);
  console.log("All AutoLog tables dropped. Restart the server to create them again.");
} finally {
  await pool.end();
}
