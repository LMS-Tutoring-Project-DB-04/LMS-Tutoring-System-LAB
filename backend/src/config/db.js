const { Pool } = require('pg');
require('dotenv').config();

const isUsingConnectionString = Boolean(process.env.DATABASE_URL);

const pool = isUsingConnectionString
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }, // wajib untuk koneksi Supabase
    })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

// Cek koneksi pertama kali saat aplikasi dijalankan
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = pool;
