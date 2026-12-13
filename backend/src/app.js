const express = require('express');
const cors = require('cors');
const pool = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');
const masterRoutes = require('./routes/masterRoutes');
const userRoutes = require('./routes/userRoutes'); // <-- 1. Import di atas

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Health check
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

// Sementara biarkan /api/sessions di sini sampai Batch 3 dipindah ke sessionRoutes.js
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

// Daftarkan Routes
app.use('/api', masterRoutes);
app.use('/api', userRoutes); // <-- 2. Pasang di bawah

// Error handler paling bawah
app.use(errorHandler);

module.exports = app;
