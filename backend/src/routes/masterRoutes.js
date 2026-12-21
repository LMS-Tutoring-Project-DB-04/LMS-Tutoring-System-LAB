const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// ============================================================================
// 1. MAJOR (Program Studi)
// ============================================================================
router.get('/majors', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_major()');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/majors', async (req, res, next) => {
  try {
    const { major_id, major_name } = req.body;
    await pool.query('CALL sp_major_insert($1, $2)', [major_id, major_name]);
    res.status(201).json({ success: true, message: 'Major berhasil ditambahkan.' });
  } catch (err) {
    next(err);
  }
});

router.put('/majors/:id', async (req, res, next) => {
  try {
    const { major_name } = req.body;
    await pool.query('CALL sp_major_update($1, $2)', [req.params.id, major_name]);
    res.json({ success: true, message: 'Major berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/majors/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_major_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Major berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 2. ROOM (Ruangan)
// ============================================================================
router.get('/rooms', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_room()');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/rooms', async (req, res, next) => {
  try {
    const { room_id, room_name, building, capacity } = req.body;
    await pool.query('CALL sp_room_insert($1, $2, $3, $4)', [
      room_id,
      room_name,
      building,
      capacity,
    ]);
    res.status(201).json({ success: true, message: 'Room berhasil ditambahkan.' });
  } catch (err) {
    next(err);
  }
});

router.put('/rooms/:id', async (req, res, next) => {
  try {
    const { room_name, building, capacity } = req.body;
    await pool.query('CALL sp_room_update($1, $2, $3, $4)', [
      req.params.id,
      room_name,
      building,
      capacity,
    ]);
    res.json({ success: true, message: 'Room berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/rooms/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_room_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Room berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 3. SUBJECT (Mata Kuliah)
// ============================================================================
router.get('/subjects', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM fn_get_subject()');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.post('/subjects', async (req, res, next) => {
  try {
    const { subject_id, major_id, subject_name } = req.body;
    await pool.query('CALL sp_subject_insert($1, $2, $3)', [
      subject_id,
      major_id,
      subject_name,
    ]);
    res.status(201).json({ success: true, message: 'Mata kuliah berhasil ditambahkan.' });
  } catch (err) {
    next(err);
  }
});

router.put('/subjects/:id', async (req, res, next) => {
  try {
    const { major_id, subject_name } = req.body;
    await pool.query('CALL sp_subject_update($1, $2, $3)', [
      req.params.id,
      major_id,
      subject_name,
    ]);
    res.json({ success: true, message: 'Mata kuliah berhasil diperbarui.' });
  } catch (err) {
    next(err);
  }
});

router.delete('/subjects/:id', async (req, res, next) => {
  try {
    await pool.query('CALL sp_subject_delete($1)', [req.params.id]);
    res.json({ success: true, message: 'Subject berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
