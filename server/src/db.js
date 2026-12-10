const { Pool } = require('pg');

// One shared pool for the whole app (reuses DB connections)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error', err);
});

module.exports = { pool };
