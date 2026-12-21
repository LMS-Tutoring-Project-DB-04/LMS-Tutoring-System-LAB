
const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// ============================================================================
// 1. LAPORAN & DAFTAR SESI TUTORING (Menggunakan View v_session_summary)
// ============================================================================

// Daftar seluruh sesi tutoring (mendukung ?major_id=... dan ?tutor_id=...)
router.get('/sessions', async (req, res, next) => {
  try {
    const { major_id, tutor_id } = req.query;
    const conditions = [];
    const params = [];

    if (major_id) {
      params.push(major_id);
      conditions.push(`major_id = $${params.length}`);
    }
    if (tutor_id) {
      params.push(tutor_id);
      conditions.push(`tutor_id = $${params.length}`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const query = `SELECT * FROM v_session_summary ${whereClause} ORDER BY session_date`;

    const result = await pool.query(query, params);
    res.json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

// Alias khusus endpoint laporan sesuai spesifikasi Bagian 4.1.A SDD
router.get('/reports/sessions', async (req, res, next) => {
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

// ============================================================================
// 2. CRUD SESI TUTORING (Memanggil sp_session_*)
// ============================================================================

// Membuat sesi tutoring baru
router.post('/sessions', async (req, res, next) => {
  try {
    const {
      session_id,
      tutor_id,
      manager_id,
      subject_id,
      room_id,
      topic_title,
      session_date,
      max_capacity,
    } = req.body;

    // Trigger di database otomatis memvalidasi jadwal anti-bentrok & kapasitas ruangan
    await pool.query(
      'CALL sp_session_insert($1, $2, $3, $4, $5, $6, $7, $8)',
      [
        session_id,
        tutor_id,
        subject_id,
        room_id || null,
        topic_title,
        session_date,
        max_capacity,
        manager_id || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Sesi tutoring baru berhasil dibuat.',
    });
  } catch (err) {
    next(err);
  }
});

// Memperbarui sesi tutoring
router.put('/sessions/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const {
      tutor_id,
      manager_id,
      subject_id,
      room_id,
      topic_title,
      session_date,
      max_capacity,
    } = req.body;

    await pool.query(
      'CALL sp_session_update($1, $2, $3, $4, $5, $6, $7, $8)',
      [
        id,
        tutor_id,
        subject_id,
        room_id || null,
        topic_title,
        session_date,
        max_capacity,
        manager_id || null,
      ]
    );

    res.json({
      success: true,
      message: 'Jadwal sesi berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

// Menghapus sesi tutoring
router.delete('/sessions/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_session_delete($1)', [req.params.id]);
    res.json({
      success: true,
      message: 'Sesi tutoring berhasil dihapus.',
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 3. PESERTA & MATERI PER SESI (Nested Resource Routes)
// ============================================================================

// Daftar peserta, status registrasi, absensi, dan rating pada 1 sesi
router.get('/sessions/:id/participants', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_session_participants($1)', [
      req.params.id,
    ]);
    res.json({
      success: true,
      session_id: req.params.id,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

// Daftar materi pembelajaran pada 1 sesi
router.get('/sessions/:id/materials', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_materials($1)', [req.params.id]);
    res.json({
      success: true,
      session_id: req.params.id,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 4. CRUD MATERI PEMBELAJARAN (learning_material)
// ============================================================================

// Menambahkan materi pembelajaran
router.post('/materials', async (req, res, next) => {
  try {
    const { material_id, session_id, title, material_type, material_url } = req.body;

    await pool.query('CALL sp_material_insert($1, $2, $3, $4, $5)', [
      material_id,
      session_id,
      title,
      material_type,
      material_url,
    ]);

    res.status(201).json({
      success: true,
      message: 'Materi pembelajaran berhasil ditambahkan.',
    });
  } catch (err) {
    next(err);
  }
});

// Memperbarui materi pembelajaran
router.put('/materials/:id', async (req, res, next) => {
  try {
    const { title, material_type, material_url } = req.body;

    await pool.query('CALL sp_material_update($1, $2, $3, $4)', [
      req.params.id,
      title,
      material_type,
      material_url,
    ]);

    res.json({
      success: true,
      message: 'Materi pembelajaran berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

// Menghapus materi pembelajaran
router.delete('/materials/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_material_delete($1)', [req.params.id]);

    res.json({
      success: true,
      message: 'Materi pembelajaran berhasil dihapus.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
