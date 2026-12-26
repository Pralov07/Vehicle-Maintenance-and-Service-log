import pool from "../config/db.js";

export async function createExtraTables() {
  await pool.query(`CREATE TABLE IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL, expires_on DATE, file_name TEXT NOT NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS notices (
    id SERIAL PRIMARY KEY, title VARCHAR(120) NOT NULL, body VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW())`);
  await pool.query(`CREATE TABLE IF NOT EXISTS mechanics (
    id SERIAL PRIMARY KEY, garage_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, name VARCHAR(100) NOT NULL)`);
}
export const query = async (sql, values) => (await pool.query(sql, values)).rows;
