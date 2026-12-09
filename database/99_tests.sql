-- ============================================================================
--  99 - TESTS
--  Menguji seed data, view, function, constraint, trigger, dan CRUD.
--
--  Cara membaca hasil:
--    - Semua berjalan tanpa error  = LULUS (lihat pesan PASS di tab Messages)
--    - Ada error berawalan GAGAL:  = ada yang tidak sesuai harapan
--
--  Seluruh tes berjalan di dalam transaksi yang di-ROLLBACK di akhir,
--  sehingga data di database tidak berubah.
--  Jalankan setelah 01-05 selesai, dengan data seed bawaan (02_seed.sql).
--  Tanggal sesi uji dihitung relatif dari waktu sekarang, jadi tidak kedaluwarsa.
-- ============================================================================

BEGIN;

-- Helper sementara (otomatis hilang setelah ROLLBACK)
CREATE FUNCTION pg_temp.assert_eq(p_label TEXT, p_actual TEXT, p_expected TEXT)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_actual IS DISTINCT FROM p_expected THEN
        RAISE EXCEPTION 'GAGAL: % -> diharapkan [%], didapat [%]', p_label, p_expected, p_actual;
    END IF;
    RAISE NOTICE 'PASS: % = %', p_label, p_actual;
END;
$$;

-- Memastikan sebuah perintah DITOLAK dengan SQLSTATE tertentu
--   23502 not_null_violation   23503 foreign_key_violation
--   23505 unique_violation     23514 check_violation
--   P0001 RAISE EXCEPTION (trigger / procedure)
CREATE FUNCTION pg_temp.expect_error(p_sql TEXT, p_sqlstate TEXT)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
    EXECUTE p_sql;
    RAISE EXCEPTION 'GAGAL: seharusnya ditolak (%), tapi berhasil: %', p_sqlstate, p_sql;
EXCEPTION WHEN OTHERS THEN
    IF SQLERRM LIKE 'GAGAL:%' THEN
        RAISE;
    ELSIF SQLSTATE = p_sqlstate THEN
        RAISE NOTICE 'PASS: ditolak [%] %', SQLSTATE, left(regexp_replace(p_sql, '\s+', ' ', 'g'), 70);
    ELSE
        RAISE EXCEPTION 'GAGAL: diharapkan [%] tapi dapat [%] (%) pada: %',
            p_sqlstate, SQLSTATE, SQLERRM, p_sql;
    END IF;
END;
$$;

DO $$
DECLARE
    v_base TIMESTAMP := date_trunc('day', LOCALTIMESTAMP) + interval '30 days';
BEGIN
    ------------------------------------------------------------------
    RAISE NOTICE '--- 1. Seed data';
    ------------------------------------------------------------------
    PERFORM pg_temp.assert_eq('jumlah major',             (SELECT count(*) FROM major)::text,             '3');
    PERFORM pg_temp.assert_eq('jumlah room',              (SELECT count(*) FROM room)::text,              '3');
    PERFORM pg_temp.assert_eq('jumlah subject',           (SELECT count(*) FROM subject)::text,           '3');
    PERFORM pg_temp.assert_eq('jumlah tutor_manager',     (SELECT count(*) FROM tutor_manager)::text,     '2');
    PERFORM pg_temp.assert_eq('jumlah student',           (SELECT count(*) FROM student)::text,           '5');
    PERFORM pg_temp.assert_eq('jumlah tutor',             (SELECT count(*) FROM tutor)::text,             '3');
    PERFORM pg_temp.assert_eq('jumlah session',           (SELECT count(*) FROM session)::text,           '3');
    PERFORM pg_temp.assert_eq('jumlah learning_material', (SELECT count(*) FROM learning_material)::text, '3');
    PERFORM pg_temp.assert_eq('jumlah regis',             (SELECT count(*) FROM regis)::text,             '7');
    PERFORM pg_temp.assert_eq('jumlah attendance',        (SELECT count(*) FROM attendance)::text,        '5');
    PERFORM pg_temp.assert_eq('jumlah feedback',          (SELECT count(*) FROM feedback)::text,          '4');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 2. View dan function baca';
    ------------------------------------------------------------------
    PERFORM pg_temp.assert_eq('v_session_summary baris',
        (SELECT count(*) FROM v_session_summary)::text, '3');
    PERFORM pg_temp.assert_eq('pendaftar SE0001',
        (SELECT jumlah_pendaftar FROM v_session_summary WHERE session_id = 'SE0001')::text, '4');
    PERFORM pg_temp.assert_eq('rating rata-rata SE0001',
        (SELECT rata_rata_rating FROM v_session_summary WHERE session_id = 'SE0001')::text, '5.00');
    PERFORM pg_temp.assert_eq('avgrating D6747', avgrating('D6747')::text, '5.00');
    PERFORM pg_temp.assert_eq('avgrating D6394', avgrating('D6394')::text, '4.00');
    PERFORM pg_temp.assert_eq('avgrating D5707', avgrating('D5707')::text, '3.00');
    PERFORM pg_temp.assert_eq('fn_get_student_regis Dave',
        (SELECT count(*) FROM fn_get_student_regis('2902622030'))::text, '2');
    PERFORM pg_temp.assert_eq('fn_get_materials SE0001',
        (SELECT count(*) FROM fn_get_materials('SE0001'))::text, '2');
    PERFORM pg_temp.assert_eq('fn_session_limit SE0002 (kuota 30, ruangan 25)',
        fn_session_limit('SE0002')::text, '25');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 3. Constraint';
    ------------------------------------------------------------------
    -- sesi uji di masa depan, dipakai juga oleh tes pendaftaran
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SET00', 'D6394', 'S0002', 'RM003', 'Sesi uji constraint', v_base + interval '9 hours', 40);
    CALL regisstudent('RC001', '2802600002', 'SET00');

    PERFORM pg_temp.expect_error(
        $q$INSERT INTO feedback (feedback_id, regis_id, rating) VALUES ('FX001', 'R0004', 9)$q$, '23514');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO feedback (feedback_id, regis_id, rating) VALUES ('FX002', 'R0001', 4)$q$, '23505');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO regis (regis_id, student_id, session_id) VALUES ('RX001', '2802600002', 'SET00')$q$, '23505');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO regis (regis_id, student_id, session_id, status) VALUES ('RX002', '2902600001', 'SET00', 'Foo')$q$, '23514');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO room (room_id, room_name, building, capacity) VALUES ('RMX01', 'x', 'y', 0)$q$, '23514');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO session (session_id, tutor_id, subject_id, topic_title, session_date)
           VALUES ('SEX01', 'TIDAKADA', 'S0001', 'x', now())$q$, '23503');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO student (student_id, full_name, email, major_id)
           VALUES ('9999999999', 'x', 'dave.wibowo@binus.ac.id', 'MJ001')$q$, '23505');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO learning_material (material_id, session_id, title, material_type)
           VALUES ('LMX01', 'SE0001', 'x', 'Podcast')$q$, '23514');
    PERFORM pg_temp.expect_error(
        $q$DELETE FROM room WHERE room_id = 'RM001'$q$, '23503');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 4. Trigger kuota dan waiting list';
    ------------------------------------------------------------------
    -- sesi uji dengan kuota 2
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SET01', 'D6747', 'S0001', 'RM002', 'Sesi uji kuota', v_base + interval '1 day 10 hours', 2);

    CALL regisstudent('RT001', '2902622030', 'SET01');
    CALL regisstudent('RT002', '2902616974', 'SET01');
    CALL regisstudent('RT003', '2902570424', 'SET01');

    PERFORM pg_temp.assert_eq('RT001 (pendaftar ke-1)',
        (SELECT status FROM regis WHERE regis_id = 'RT001'), 'Confirmed');
    PERFORM pg_temp.assert_eq('RT002 (pendaftar ke-2)',
        (SELECT status FROM regis WHERE regis_id = 'RT002'), 'Confirmed');
    PERFORM pg_temp.assert_eq('RT003 (melebihi kuota)',
        (SELECT status FROM regis WHERE regis_id = 'RT003'), 'Waiting List');
    PERFORM pg_temp.assert_eq('fn_get_session_participants SET01',
        (SELECT count(*) FROM fn_get_session_participants('SET01'))::text, '3');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 5. Trigger absensi';
    ------------------------------------------------------------------
    PERFORM pg_temp.expect_error(
        $q$CALL sp_attendance_insert('AT001', 'RT003', 'Present', '2026-12-20 10:05')$q$, 'P0001');
    PERFORM pg_temp.expect_error(
        $q$CALL sp_attendance_insert('AT002', 'RT001', 'Present')$q$, 'P0001');
    PERFORM pg_temp.expect_error(
        $q$CALL sp_attendance_insert('AT003', 'RT001', 'Absent', '2026-12-20 10:05')$q$, 'P0001');

    CALL sp_attendance_insert('AT004', 'RT001', 'Present', '2026-12-20 10:05');
    CALL sp_attendance_update('AT004', 'Late', '2026-12-20 10:20');
    PERFORM pg_temp.assert_eq('status absensi setelah update',
        (SELECT status FROM attendance WHERE attendance_id = 'AT004'), 'Late');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 6. CRUD feedback';
    ------------------------------------------------------------------
    CALL sp_feedback_insert('FT001', 'RT001', 5, 'ok');
    CALL sp_feedback_update('FT001', 4, 'cukup');
    PERFORM pg_temp.assert_eq('rating setelah update',
        (SELECT rating FROM feedback WHERE feedback_id = 'FT001')::text, '4');
    PERFORM pg_temp.expect_error(
        $q$CALL sp_feedback_update('TIDAKADA', 3, 'x')$q$, 'P0001');

    CALL sp_attendance_insert('AT005', 'RT002', 'Present', '2026-12-20 10:00');
    PERFORM pg_temp.expect_error(
        $q$CALL sp_feedback_insert('FT003', 'RT002', 9, 'x')$q$, '23514');
    CALL sp_feedback_insert('FT002', 'RT002', 3, 'sementara');
    CALL sp_feedback_delete('FT002');
    PERFORM pg_temp.assert_eq('feedback FT002 setelah delete',
        (SELECT count(*) FROM feedback WHERE feedback_id = 'FT002')::text, '0');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 7. Pembatalan: antrian naik dan data turunan ikut terhapus';
    ------------------------------------------------------------------
    CALL sp_regis_cancel('RT001');
    PERFORM pg_temp.assert_eq('RT003 setelah RT001 batal',
        (SELECT status FROM regis WHERE regis_id = 'RT003'), 'Confirmed');
    PERFORM pg_temp.assert_eq('attendance RT001 ikut terhapus',
        (SELECT count(*) FROM attendance WHERE regis_id = 'RT001')::text, '0');
    PERFORM pg_temp.assert_eq('feedback RT001 ikut terhapus',
        (SELECT count(*) FROM feedback WHERE regis_id = 'RT001')::text, '0');
    PERFORM pg_temp.expect_error($q$CALL sp_regis_cancel('TIDAKADA')$q$, 'P0001');

    CALL sp_regis_update_status('RT003', 'Waiting List');
    PERFORM pg_temp.assert_eq('status regis setelah update',
        (SELECT status FROM regis WHERE regis_id = 'RT003'), 'Waiting List');

    CALL sp_session_delete('SET01');
    PERFORM pg_temp.assert_eq('regis ikut terhapus saat sesi dihapus',
        (SELECT count(*) FROM regis WHERE session_id = 'SET01')::text, '0');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 8. CRUD student';
    ------------------------------------------------------------------
    CALL sp_student_insert('2902999999', 'Tes', 'tes@binus.ac.id', '081', 'MJ001', 29);
    PERFORM pg_temp.assert_eq('nama student baru',
        (SELECT full_name FROM fn_get_student('2902999999')), 'Tes');
    CALL sp_student_update('2902999999', 'Tes Baru', 'tes@binus.ac.id', NULL, 'MJ002', 29);
    PERFORM pg_temp.assert_eq('jurusan setelah update',
        (SELECT major_name FROM fn_get_student('2902999999')), 'Information Systems');
    CALL sp_student_delete('2902999999');
    PERFORM pg_temp.assert_eq('student setelah delete',
        (SELECT count(*) FROM fn_get_student('2902999999'))::text, '0');
    PERFORM pg_temp.expect_error($q$CALL sp_student_delete('2902999999')$q$, 'P0001');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 9. CRUD session dan materi';
    ------------------------------------------------------------------
    CALL sp_session_insert('SET09', 'D6747', 'S0001', 'RM001', 'Tes', v_base + interval '3 days 10 hours');
    PERFORM pg_temp.assert_eq('kuota bawaan sesi baru',
        (SELECT max_capacity FROM session WHERE session_id = 'SET09')::text, '30');
    CALL sp_session_update('SET09', 'D6747', 'S0001', 'RM001', 'Tes Rev', v_base + interval '3 days 10 hours', 10);
    PERFORM pg_temp.assert_eq('kuota setelah update',
        (SELECT max_capacity FROM session WHERE session_id = 'SET09')::text, '10');

    CALL sp_material_insert('LMT01', 'SET09', 'Materi', 'PDF');
    CALL sp_material_update('LMT01', 'Materi Rev', 'Link', 'https://example.com/x');
    PERFORM pg_temp.assert_eq('judul materi setelah update',
        (SELECT title FROM fn_get_materials('SET09')), 'Materi Rev');
    CALL sp_material_delete('LMT01');
    PERFORM pg_temp.assert_eq('materi setelah delete',
        (SELECT count(*) FROM fn_get_materials('SET09'))::text, '0');

    CALL sp_session_delete('SET09');
    PERFORM pg_temp.assert_eq('sesi setelah delete',
        (SELECT count(*) FROM session WHERE session_id = 'SET09')::text, '0');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 10. EC12 Ruangan dan tutor tidak boleh dobel jadwal';
    ------------------------------------------------------------------
    -- dasar: SET00 = tutor D6394, ruangan RM003, v_base + 9 jam
    PERFORM pg_temp.expect_error(format(
        $q$INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
           VALUES ('SED01', 'D6394', 'S0001', 'RM001', 'tutor sama', %L, 10)$q$,
        v_base + interval '9 hours'), 'P0001');
    PERFORM pg_temp.expect_error(format(
        $q$INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
           VALUES ('SED02', 'D6747', 'S0001', 'RM003', 'ruangan sama', %L, 10)$q$,
        v_base + interval '9 hours'), 'P0001');

    -- waktu berbeda, atau tutor dan ruangan berbeda: boleh
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SED03', 'D6394', 'S0001', 'RM003', 'waktu beda', v_base + interval '11 hours', 10);
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SED04', 'D6747', 'S0001', 'RM001', 'tutor dan ruangan beda', v_base + interval '9 hours', 10);
    -- ruangan kosong (NULL) tidak dianggap bentrok
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SED05', 'D5707', 'S0001', NULL, 'tanpa ruangan 1', v_base + interval '13 hours', 10);
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SED06', 'D6747', 'S0001', NULL, 'tanpa ruangan 2', v_base + interval '13 hours', 10);
    PERFORM pg_temp.assert_eq('sesi uji bentrok yang lolos',
        (SELECT count(*) FROM session WHERE session_id IN ('SED03', 'SED04', 'SED05', 'SED06'))::text, '4');

    -- UPDATE yang membuat bentrok ditolak
    PERFORM pg_temp.expect_error(format(
        $q$UPDATE session SET session_date = %L WHERE session_id = 'SED03'$q$,
        v_base + interval '9 hours'), 'P0001');
    -- UPDATE yang tidak mengubah tutor/ruangan/waktu tetap boleh
    UPDATE session SET topic_title = 'judul baru' WHERE session_id = 'SET00';
    PERFORM pg_temp.assert_eq('update judul sesi',
        (SELECT topic_title FROM session WHERE session_id = 'SET00'), 'judul baru');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 11. EC13 Kuota sesi tidak boleh melebihi kapasitas ruangan';
    ------------------------------------------------------------------
    -- RM002 berkapasitas 25
    PERFORM pg_temp.expect_error(format(
        $q$INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
           VALUES ('SEC01', 'D5707', 'S0001', 'RM002', 'kuota 26', %L, 26)$q$,
        v_base + interval '2 days 9 hours'), 'P0001');
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SEC02', 'D5707', 'S0001', 'RM002', 'kuota 25', v_base + interval '2 days 9 hours', 25);
    PERFORM pg_temp.assert_eq('kuota 25 di ruangan 25 diterima',
        (SELECT max_capacity FROM session WHERE session_id = 'SEC02')::text, '25');

    -- sesi seed SE0002 (kuota 30 di ruangan 25): kuota 26 ditolak, 25 diterima
    PERFORM pg_temp.expect_error(
        $q$UPDATE session SET max_capacity = 26 WHERE session_id = 'SE0002'$q$, 'P0001');
    UPDATE session SET max_capacity = 25 WHERE session_id = 'SE0002';
    PERFORM pg_temp.assert_eq('kuota SE0002 setelah dikoreksi',
        (SELECT max_capacity FROM session WHERE session_id = 'SE0002')::text, '25');

    -- pindah ke ruangan lebih kecil dari kuota ditolak (RM002 kapasitas 25, kuota SEC03 = 30)
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SEC03', 'D5707', 'S0001', 'RM003', 'kuota 30', v_base + interval '4 days 9 hours', 30);
    PERFORM pg_temp.expect_error(
        $q$UPDATE session SET room_id = 'RM002' WHERE session_id = 'SEC03'$q$, 'P0001');

    -- kuota tidak boleh turun di bawah jumlah Confirmed (SEC03 diisi 2 pendaftar Confirmed)
    CALL regisstudent('RK001', '2902622030', 'SEC03');
    CALL regisstudent('RK002', '2902616974', 'SEC03');
    PERFORM pg_temp.expect_error(
        $q$UPDATE session SET max_capacity = 1 WHERE session_id = 'SEC03'$q$, 'P0001');
    UPDATE session SET max_capacity = 2 WHERE session_id = 'SEC03';
    PERFORM pg_temp.assert_eq('kuota SEC03 turun ke jumlah Confirmed',
        (SELECT max_capacity FROM session WHERE session_id = 'SEC03')::text, '2');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 12. EC14 Pendaftaran tidak boleh setelah sesi lewat';
    ------------------------------------------------------------------
    -- semua sesi seed sudah lewat
    PERFORM pg_temp.expect_error(
        $q$CALL regisstudent('RP001', '2802600002', 'SE0003')$q$, 'P0001');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO regis (regis_id, student_id, session_id) VALUES ('RP002', '2902600001', 'SE0002')$q$, 'P0001');
    PERFORM pg_temp.assert_eq('pendaftaran ke sesi lewat tidak tersimpan',
        (SELECT count(*) FROM regis WHERE regis_id IN ('RP001', 'RP002'))::text, '0');

    -- sesi yang sudah mulai tapi belum selesai juga dianggap lewat
    INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity)
    VALUES ('SEP01', 'D5707', 'S0001', 'RM001', 'baru saja mulai', LOCALTIMESTAMP - interval '1 hour', 10);
    PERFORM pg_temp.expect_error(
        $q$CALL regisstudent('RP003', '2802600002', 'SEP01')$q$, 'P0001');

    -- sesi di masa depan boleh
    CALL regisstudent('RP004', '2802600002', 'SEC02');
    PERFORM pg_temp.assert_eq('pendaftaran ke sesi mendatang',
        (SELECT status FROM regis WHERE regis_id = 'RP004'), 'Confirmed');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 13. EC15 Feedback hanya untuk peserta yang hadir';
    ------------------------------------------------------------------
    -- RK001: terdaftar, belum ada absensi
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO feedback (feedback_id, regis_id, rating, comments) VALUES ('FH01', 'RK001', 5, 'x')$q$, 'P0001');
    -- RK001 absen
    CALL sp_attendance_insert('AH01', 'RK001', 'Absent');
    PERFORM pg_temp.expect_error(
        $q$INSERT INTO feedback (feedback_id, regis_id, rating, comments) VALUES ('FH01', 'RK001', 5, 'x')$q$, 'P0001');
    -- RK001 diubah jadi hadir (Late): feedback boleh
    CALL sp_attendance_update('AH01', 'Late', LOCALTIMESTAMP);
    INSERT INTO feedback (feedback_id, regis_id, rating, comments) VALUES ('FH01', 'RK001', 5, 'x');
    PERFORM pg_temp.assert_eq('feedback peserta Late',
        (SELECT rating FROM feedback WHERE feedback_id = 'FH01')::text, '5');
    -- RK002: Present, feedback boleh
    CALL sp_attendance_insert('AH02', 'RK002', 'Present', LOCALTIMESTAMP);
    INSERT INTO feedback (feedback_id, regis_id, rating, comments) VALUES ('FH02', 'RK002', 4, 'y');
    PERFORM pg_temp.assert_eq('feedback peserta Present',
        (SELECT rating FROM feedback WHERE feedback_id = 'FH02')::text, '4');
    -- memindahkan feedback ke pendaftaran tanpa kehadiran ditolak
    PERFORM pg_temp.expect_error(
        $q$UPDATE feedback SET regis_id = 'RP004' WHERE feedback_id = 'FH02'$q$, 'P0001');
    -- mengubah rating tidak perlu cek ulang
    UPDATE feedback SET rating = 3 WHERE feedback_id = 'FH02';
    PERFORM pg_temp.assert_eq('update rating feedback',
        (SELECT rating FROM feedback WHERE feedback_id = 'FH02')::text, '3');

    ------------------------------------------------------------------
    RAISE NOTICE '--- 14. Daftar trigger terpasang';
    ------------------------------------------------------------------
    PERFORM pg_temp.assert_eq('jumlah trigger buatan',
        (SELECT count(*) FROM pg_trigger WHERE NOT tgisinternal)::text, '7');

    RAISE NOTICE '=== SEMUA TES LULUS ===';
END;
$$;

ROLLBACK;
