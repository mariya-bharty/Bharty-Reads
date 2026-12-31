// =============================================================
//  PostgreSQL connection pool (pg) – points at Supabase
// =============================================================
const { Pool } = require('pg');

// DATABASE_URL comes from .env, e.g.
// postgresql://postgres:PASSWORD@db.kmsktvqbdvtrxibtooxr.supabase.co:5432/postgres
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires SSL
  max: 10,                              // small pool is enough for this app
});

// Quick helper: run a parameterised query and return only the rows
async function query(text, params) {
  const result = await pool.query(text, params);
  return result.rows;
}

module.exports = { pool, query };
