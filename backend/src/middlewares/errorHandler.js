function errorHandler(err, req, res, next) {
  console.error('[DB/Server Error]:', err.code || '', err.message);

  // Pemetaan kode error PostgreSQL (SQLSTATE)
  switch (err.code) {
    case '23505': // unique_violation
      return res.status(409).json({
        success: false,
        code: err.code,
        message: 'Data sudah terdaftar atau duplikat.',
        detail: err.detail || err.message,
      });

    case '23503': // foreign_key_violation
      return res.status(400).json({
        success: false,
        code: err.code,
        message: 'Referensi data tidak valid atau data masih digunakan oleh tabel lain.',
        detail: err.detail || err.message,
      });

    case '23514': // check_violation
      return res.status(400).json({
        success: false,
        code: err.code,
        message: 'Nilai input tidak memenuhi aturan validasi database.',
        detail: err.message,
      });

    case '23502': // not_null_violation
      return res.status(400).json({
        success: false,
        code: err.code,
        message: `Kolom wajib (${err.column || 'unknown'}) tidak boleh kosong.`,
      });

    case 'P0001': // raise_exception dari Trigger atau Stored Procedure
      return res.status(400).json({
        success: false,
        code: err.code,
        message: err.message,
      });

    default:
      return res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server atau koneksi database.',
        detail: err.message,
      });
  }
}

module.exports = errorHandler;
