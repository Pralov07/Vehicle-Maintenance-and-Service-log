import "dotenv/config";
import pg from "pg";

const { Pool, Client, types } = pg;

// By default `pg` returns NUMERIC (1700) and BIGINT (20, e.g. COUNT(*)) as
// strings. Convert them to real JS numbers so costs and totals behave
// properly in JSON. DATE (1082) is kept as a plain "YYYY-MM-DD" string so
// time zones can never shift a service date by one day.
types.setTypeParser(1700, (value) => parseFloat(value));
types.setTypeParser(20, (value) => parseInt(value, 10));
types.setTypeParser(1082, (value) => value);

const DB_NAME = process.env.DB_NAME;

// Connection details shared by the pool and the one-off setup client
const serverConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
};

// The pool is what the whole app uses to run queries
const pool = new Pool({ ...serverConfig, database: DB_NAME });

pool.on("error", (err) => {
  console.error("Unexpected database error", err);
});

// Creates the AutoLog database if it does not exist yet.
// We connect to the default "postgres" database to do this.
export async function ensureDatabase() {
  // DB_NAME is placed directly in a CREATE DATABASE statement (it cannot be a
  // $1 parameter), so only allow safe characters.
  if (!/^[A-Za-z0-9_]+$/.test(DB_NAME ?? "")) {
    throw new Error("DB_NAME must contain only letters, numbers, and underscores");
  }

  const client = new Client({ ...serverConfig, database: "postgres" });
  await client.connect();

  try {
    const result = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [DB_NAME],
    );

    if (result.rowCount === 0) {
      await client.query(`CREATE DATABASE ${DB_NAME}`);
      console.log(`Database ${DB_NAME} created`);
    }
  } finally {
    await client.end();
  }
}

// Quick check that the pool can really talk to PostgreSQL
export async function testConnection() {
  const result = await pool.query("SELECT NOW() AS now");
  console.log("Database connected at", result.rows[0].now);
}

export default pool;
