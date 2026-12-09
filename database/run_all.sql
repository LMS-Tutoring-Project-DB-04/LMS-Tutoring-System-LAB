-- ============================================================================
--  RUN ALL - menjalankan 01 sampai 05 berurutan
--
--  HANYA untuk psql (terminal), TIDAK jalan di Query Tool pgAdmin
--  karena memakai perintah \ir milik psql.
--
--  Contoh (dari dalam folder ini):
--    psql -U postgres -d nama_database -f run_all.sql
--
--  File ini tidak menjalankan 00_reset.sql. Untuk bangun ulang database
--  yang sudah berisi, jalankan 00_reset.sql terlebih dahulu.
-- ============================================================================

\set ON_ERROR_STOP on

\ir 01_schema.sql
\ir 02_seed.sql
\ir 03_views.sql
\ir 04_functions.sql
\ir 05_triggers.sql
