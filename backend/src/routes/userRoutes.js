const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// ============================================================================
// 1. TUTOR MANAGER
// ============================================================================
router.get('/managers', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_manager()');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/managers', async (req, res, next) => {
  try {
    const { manager_id, full_name, email, phone_number } = req.body;
    await pool.query('CALL sp_manager_insert($1, $2, $3, $4)', [
      manager_id,
      full_name,
      email,
      phone_number || null,
    ]);
    res.status(201).json({ success: true, message: 'Tutor Manager berhasil ditambahkan.' });
  } catch (err) {
    next(err);
  }
});

router.put('/managers/:id', async (req, res, next) => {
  try {
    const { full_name, email, phone_number } = req.body;
    await pool.query('CALL sp_manager_update($1, $2, $3, $4)', [
      req.params.id,
      full_name,
      email,
      phone_number || null,
    ]);
    res.json({ success: true, message: 'Tutor Manager berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/managers/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_manager_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Tutor Manager berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 2. TUTOR & RATING PERFORMA
// ============================================================================
router.get('/tutors', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_tutor()');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

// Menghitung rata-rata rating seorang tutor menggunakan function avgrating()
router.get('/tutors/:id/rating', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT avgrating($1) AS average_rating', [req.params.id]);
    res.json({
      success: true,
      tutor_id: req.params.id,
      average_rating: result.rows[0].average_rating,
    });
  } catch (err) {
    next(err);
  }
});

// TUTOR / DOSEN PENDAMPING
router.post('/tutors', async (req, res, next) => {
  try {
    const {
      tutor_id,
      manager_id,
      major_id,
      full_name,
      email,
      phone_number,
      expertise,
    } = req.body;
    await pool.query('CALL sp_tutor_insert($1, $2, $3, $4, $5, $6, $7)', [
      tutor_id,
      manager_id || null,
      full_name,
      email,
      phone_number || null,
      expertise,
      major_id || null,
    ]);
    res.status(201).json({ success: true, message: 'Tutor berhasil ditambahkan.' });
  } catch (err) {
    next(err);
  }
});

router.put('/tutors/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      manager_id,
      major_id,
      full_name,
      email,
      phone_number,
      expertise,
    } = req.body;
    await pool.query('CALL sp_tutor_update($1, $2, $3, $4, $5, $6, $7)', [
      id,
      manager_id || null,
      full_name,
      email,
      phone_number || null,
      expertise,
      major_id || null,
    ]);
    res.json({ success: true, message: 'Data tutor berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/tutors/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_tutor_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Tutor berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 3. STUDENT (Mahasiswa)
// ============================================================================
router.get('/students', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        s.student_id,
        s.full_name,
        s.email,
        s.phone_number,
        s.major_id,
        m.major_name,
        s.binusian_year
      FROM student s
      LEFT JOIN major m ON m.major_id = s.major_id
      ORDER BY s.student_id
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

// Mengambil profil 1 mahasiswa berdasarkan NIM (student_id)
router.get('/students/:id', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_student($1)', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: `Student ${req.params.id} tidak ditemukan.`,
      });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

router.put('/students/:id', async (req, res, next) => {
  try {
    const { full_name, email, phone_number, major_id, binusian_year } = req.body;
    await pool.query('CALL sp_student_update($1, $2, $3, $4, $5, $6)', [
      req.params.id,
      full_name,
      email,
      phone_number || null,
      major_id,
      binusian_year || null,
    ]);
    res.json({ success: true, message: 'Profil Student berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/students/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_student_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Student berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
