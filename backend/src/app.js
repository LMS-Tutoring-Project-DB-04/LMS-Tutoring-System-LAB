const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const masterRoutes = require('./routes/masterRoutes');
const app = express();

// Middleware dasar
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// 1. Cek kesehatan server & koneksi database
app.get('/api/health', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT NOW() AS server_time');
    res.json({
      success: true,
      message: 'Backend LMS Tutoring terhubung ke PostgreSQL!',
      database_time: result.rows[0].server_time,
    });
  } catch (err) {
    next(err);
  }
});

// 2. Tes ambil data dari View v_session_summary
app.get('/api/sessions', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM v_session_summary ORDER BY session_date');
    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

app.use('/api', masterRoutes);
// Middleware penangkap error (wajib diletakkan paling bawah)
app.use(errorHandler);

module.exports = app;
