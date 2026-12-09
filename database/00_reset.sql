-- ============================================================================
--  00 - RESET
--  PERINGATAN: file ini MENGHAPUS semua tabel (beserta datanya), view,
--  function, procedure, dan trigger milik proyek LMS di schema public.
--  Jalankan hanya jika ingin membangun ulang database dari file 01-05.
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS v_session_summary;

-- Trigger ikut terhapus bersama tabelnya
DROP TABLE IF EXISTS feedback, attendance, regis, learning_material, session,
                     tutor, student, tutor_manager, subject, room, major CASCADE;

-- Hapus semua function dan procedure di schema public
-- (kecuali yang dibawa oleh extension)
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN
        SELECT p.oid::regprocedure AS sig, p.prokind
        FROM pg_proc p
        WHERE p.pronamespace = 'public'::regnamespace
          AND NOT EXISTS (
              SELECT 1 FROM pg_depend d
              WHERE d.objid = p.oid AND d.deptype = 'e'
          )
    LOOP
        EXECUTE format(
            'DROP %s IF EXISTS %s CASCADE',
            CASE r.prokind WHEN 'p' THEN 'PROCEDURE' ELSE 'FUNCTION' END,
            r.sig
        );
    END LOOP;
END;
$$;

COMMIT;
