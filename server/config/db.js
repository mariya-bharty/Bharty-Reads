// =============================================================
//  PostgreSQL connection pool (pg) – points at Supabase
// =============================================================
const { Pool } = require('pg');

// DATABASE_URL comes from .env, e.g.
// postgresql://postgres:PASSWORD@db.kmsktvqbdvtrxibtooxr.supabase.co:5432/postgres
//  OR the session-pooler URL (preferred):
// postgresql://postgres.kmsktvqbdvtrxibtooxr:PASSWORD@aws-0-xx.pooler.supabase.com:5432/postgres
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires SSL
  max: 10,
  connectionTimeoutMillis: 10000,     // fail fast if host unreachable
  idleTimeoutMillis: 30000,
  // Force IPv4 so Node never picks the IPv6 address that blocks on
  // some home/corporate networks when using the direct host.
  family: 4,
});

// Test the connection at startup so misconfiguration is caught early
pool.query('SELECT 1').catch((err) => {
  console.error('⚠️  Database connection failed:', err.message);
  console.error('   Check DATABASE_URL in server/.env');
});

// Quick helper: run a parameterised query and return only the rows
async function query(text, params) {
  const result = await pool.query(text, params);
  return result.rows;
}

module.exports = { pool, query };
