import pool from "../config/db.js";

// Dashboard numbers for the three roles.

// Admin: "Platform Analytics & Access Roles" cards
export async function platformStats() {
  const result = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM users WHERE role = 'garage') AS garages,
      (SELECT COUNT(*) FROM users WHERE role = 'admin') AS admins,
      (SELECT COUNT(*) FROM vehicles) AS vehicles,
      (SELECT COUNT(*) FROM service_logs) AS entries,
      (SELECT COALESCE(SUM(cost), 0) FROM service_logs) AS spending,
      (SELECT COALESCE(SUM(total), 0) FROM estimates WHERE status = 'completed') AS billing,
      (SELECT COUNT(*) FROM jobs WHERE status IN ('checked_in', 'in_progress', 'ready')) AS active_jobs
  `);
  return result.rows[0];
}

// Owner: "Financial Dashboard"
export async function ownerDashboard(ownerId) {
  const totals = await pool.query(
    `SELECT COALESCE(SUM(l.cost), 0) AS total_spent,
            COALESCE(SUM(l.cost) FILTER (
              WHERE date_trunc('month', l.service_date) = date_trunc('month', CURRENT_DATE)
            ), 0) AS this_month,
            COUNT(l.id) AS entries
     FROM service_logs l JOIN vehicles v ON v.id = l.vehicle_id
     WHERE v.owner_id = $1`,
    [ownerId],
  );

  // "Spending per vehicle" table
  const perVehicle = await pool.query(
    `SELECT v.id, v.make, v.model, v.year, COUNT(l.id) AS entries,
            COALESCE(SUM(l.cost), 0) AS total
     FROM vehicles v LEFT JOIN service_logs l ON l.vehicle_id = v.id
     WHERE v.owner_id = $1
     GROUP BY v.id ORDER BY v.id`,
    [ownerId],
  );

  // "Monthly spending" bar chart (e.g. month = "2026-09")
  const monthly = await pool.query(
    `SELECT to_char(date_trunc('month', l.service_date), 'YYYY-MM') AS month,
            SUM(l.cost) AS total
     FROM service_logs l JOIN vehicles v ON v.id = l.vehicle_id
     WHERE v.owner_id = $1
     GROUP BY 1 ORDER BY 1`,
    [ownerId],
  );

  return { ...totals.rows[0], perVehicle: perVehicle.rows, monthly: monthly.rows };
}

// Garage: "Billed today / This month / Estimates" cards
export async function garageStats(garageId) {
  const result = await pool.query(
    `SELECT
       COALESCE(SUM(total) FILTER (WHERE estimate_date = CURRENT_DATE), 0) AS billed_today,
       COALESCE(SUM(total) FILTER (
         WHERE date_trunc('month', estimate_date) = date_trunc('month', CURRENT_DATE)
       ), 0) AS billed_this_month,
       COUNT(*) AS estimates
     FROM estimates WHERE garage_id = $1`,
    [garageId],
  );
  return result.rows[0];
}
