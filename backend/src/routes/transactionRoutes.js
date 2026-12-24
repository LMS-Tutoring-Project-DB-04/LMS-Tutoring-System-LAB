const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// ============================================================================
// 1. REGISTRASI SESI (regis)
// ============================================================================

// Riwayat pendaftaran sesi milik 1 mahasiswa
router.get('/students/:id/registrations', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM fn_get_student_regis($1)',
      [id]
    );

    res.json({
      success: true,
      student_id: id,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

// Daftar ke sesi (otomatis menetapkan status Confirmed atau Waiting List)
router.post('/registrations', async (req, res, next) => {
  try {
    const { regis_id, student_id, session_id } = req.body;
    await pool.query('CALL regisstudent($1, $2, $3)', [regis_id, student_id, session_id]);

    const checkRes = await pool.query(
      'SELECT status FROM regis WHERE regis_id = $1',
      [regis_id]
    );
    const assignedStatus = checkRes.rows[0]?.status || 'Confirmed';

    res.status(201).json({
      success: true,
      status: assignedStatus,
      message:
        assignedStatus === 'Waiting List'
          ? 'Kuota penuh. Anda masuk ke antrian Waiting List.'
          : 'Pendaftaran berhasil! Status Anda: Confirmed.',
    });
  } catch (err) {
    next(err);
  }
});

// Ubah status registrasi secara manual (khusus Admin / Manager)
router.put('/registrations/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query('CALL sp_regis_update_status($1, $2)', [req.params.id, status]);
    res.json({
      success: true,
      message: 'Status registrasi berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

// Batal daftar (trigger/procedure otomatis menaikkan antrian Waiting List)
router.delete('/registrations/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_regis_cancel($1)', [req.params.id]);
    res.json({
      success: true,
      message: 'Pendaftaran berhasil dibatalkan.',
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 2. KEHADIRAN PESERTA (attendance)
// ============================================================================

// Catat kehadiran peserta (divalidasi database hanya untuk status Confirmed)
router.post('/attendance', async (req, res, next) => {
  try {
    const { attendance_id, regis_id, status, check_in_time } = req.body;
    await pool.query('CALL sp_attendance_insert($1, $2, $3, $4)', [
      attendance_id,
      regis_id,
      status,
      check_in_time || null,
    ]);
    res.status(201).json({
      success: true,
      message: 'Data kehadiran berhasil dicatat.',
    });
  } catch (err) {
    next(err);
  }
});

router.put('/attendance/:id', async (req, res, next) => {
  try {
    const { status, check_in_time } = req.body;
    await pool.query('CALL sp_attendance_update($1, $2, $3)', [
      req.params.id,
      status,
      check_in_time || null,
    ]);
    res.json({
      success: true,
      message: 'Data kehadiran berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/attendance/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_attendance_delete($1)', [req.params.id]);
    res.json({
      success: true,
      message: 'Data kehadiran berhasil dihapus.',
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 3. FEEDBACK & RATING (feedback)
// ============================================================================

// Kirim rating (1-5) & komentar (divalidasi database hanya untuk peserta hadir)
router.post('/feedback', async (req, res, next) => {
  try {
    const { feedback_id, regis_id, rating, comments } = req.body;
    await pool.query('CALL sp_feedback_insert($1, $2, $3, $4)', [
      feedback_id,
      regis_id,
      rating,
      comments || null,
    ]);
    res.status(201).json({
      success: true,
      message: 'Feedback berhasil dikirim.',
    });
  } catch (err) {
    next(err);
  }
});

router.put('/feedback/:id', async (req, res, next) => {
  try {
    const { rating, comments } = req.body;
    await pool.query('CALL sp_feedback_update($1, $2, $3)', [
      req.params.id,
      rating,
      comments || null,
    ]);
    res.json({
      success: true,
      message: 'Feedback berhasil diperbarui.',
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/feedback/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_feedback_delete($1)', [req.params.id]);
    res.json({
      success: true,
      message: 'Feedback berhasil dihapus.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
