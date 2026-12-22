-- ============================================================================
--  05 - TRIGGERS (Gabungan: validasi session + 7 trigger utama)
--  Butuh 04_functions.sql (memakai fn_session_limit).
--  Bisa dijalankan ulang kapan saja (DROP TRIGGER IF EXISTS + CREATE).
-- ============================================================================

BEGIN;

-- ============================================================================
-- VALIDASI INPUT SESSION
-- ============================================================================

-- 8. Validasi input wajib & logika dosen pendamping pada session
CREATE OR REPLACE FUNCTION trg_fn_session_validate_input()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.tutor_id IS NULL OR TRIM(NEW.tutor_id) = '' THEN
        RAISE EXCEPTION 'Tutor wajib dipilih sebelum menyimpan jadwal sesi.';
    END IF;

    IF NEW.advisor_id IS NOT NULL AND (NEW.tutor_id IS NULL OR TRIM(NEW.tutor_id) = '') THEN
        RAISE EXCEPTION 'Dosen pendamping hanya dapat di-assign jika tutor utama sudah dipilih.';
    END IF;

    IF NEW.subject_id IS NULL OR TRIM(NEW.subject_id) = '' THEN
        RAISE EXCEPTION 'Mata kuliah wajib dipilih.';
    END IF;

    IF NEW.topic_title IS NULL OR TRIM(NEW.topic_title) = '' THEN
        RAISE EXCEPTION 'Topik sesi tidak boleh kosong.';
    END IF;

    IF NEW.session_date IS NULL THEN
        RAISE EXCEPTION 'Tanggal dan jam sesi wajib diisi.';
    END IF;

    IF NEW.max_capacity IS NULL OR NEW.max_capacity <= 0 THEN
        RAISE EXCEPTION 'Kuota sesi wajib diisi dan harus lebih dari 0.';
    END IF;

    NEW.topic_title := TRIM(NEW.topic_title);
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_session_validate_input ON session;
CREATE TRIGGER trg_session_validate_input
    BEFORE INSERT OR UPDATE ON session
    FOR EACH ROW EXECUTE FUNCTION trg_fn_session_validate_input();


-- ============================================================================
-- TRIGGER
-- ============================================================================

-- 1. Pendaftaran penuh -> otomatis masuk 'Waiting List'
CREATE OR REPLACE FUNCTION trg_fn_regis_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_limit      INTEGER;
    v_confirmed  INTEGER;
BEGIN
    -- kunci baris sesi agar pendaftaran bersamaan tidak melewati kuota
    PERFORM 1 FROM session WHERE session_id = NEW.session_id FOR UPDATE;

    v_limit := fn_session_limit(NEW.session_id);

    IF v_limit IS NOT NULL AND COALESCE(NEW.status, 'Confirmed') = 'Confirmed' THEN
        SELECT COUNT(*) INTO v_confirmed
        FROM regis
        WHERE session_id = NEW.session_id
          AND status = 'Confirmed';

        IF v_confirmed >= v_limit THEN
            NEW.status := 'Waiting List';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_regis_capacity ON regis;
CREATE TRIGGER trg_regis_capacity
    BEFORE INSERT ON regis
    FOR EACH ROW EXECUTE FUNCTION trg_fn_regis_capacity();


-- 2. Ada pendaftar 'Confirmed' yang batal -> antrian Waiting List tertua naik
CREATE OR REPLACE FUNCTION trg_fn_regis_promote_waitlist()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_confirmed  INTEGER;
    v_limit      INTEGER;
BEGIN
    IF OLD.status = 'Confirmed' THEN
        v_limit := fn_session_limit(OLD.session_id);

        SELECT COUNT(*) INTO v_confirmed
        FROM regis
        WHERE session_id = OLD.session_id
          AND status = 'Confirmed';

        IF v_limit IS NULL OR v_confirmed < v_limit THEN
            UPDATE regis
            SET status = 'Confirmed'
            WHERE regis_id = (
                SELECT regis_id
                FROM regis
                WHERE session_id = OLD.session_id
                  AND status = 'Waiting List'
                ORDER BY regis_date, regis_id
                LIMIT 1
            );
        END IF;
    END IF;

    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_regis_promote_waitlist ON regis;
CREATE TRIGGER trg_regis_promote_waitlist
    AFTER DELETE ON regis
    FOR EACH ROW EXECUTE FUNCTION trg_fn_regis_promote_waitlist();


-- 3. Validasi absensi: hanya untuk pendaftar Confirmed, dan check-in konsisten dengan status
CREATE OR REPLACE FUNCTION trg_fn_attendance_validate()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_regis_status VARCHAR(20);
BEGIN
    SELECT status INTO v_regis_status FROM regis WHERE regis_id = NEW.regis_id;

    IF v_regis_status IS DISTINCT FROM 'Confirmed' THEN
        RAISE EXCEPTION 'Absensi hanya untuk pendaftaran berstatus Confirmed (regis_id=%, status=%)',
            NEW.regis_id, COALESCE(v_regis_status, 'tidak ditemukan');
    END IF;

    IF NEW.status IN ('Present', 'Late') AND NEW.check_in_time IS NULL THEN
        RAISE EXCEPTION 'check_in_time wajib diisi untuk status %', NEW.status;
    END IF;

    IF NEW.status = 'Absent' AND NEW.check_in_time IS NOT NULL THEN
        RAISE EXCEPTION 'check_in_time harus NULL untuk status Absent';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_attendance_validate ON attendance;
CREATE TRIGGER trg_attendance_validate
    BEFORE INSERT OR UPDATE ON attendance
    FOR EACH ROW EXECUTE FUNCTION trg_fn_attendance_validate();


-- 4. EC12 - Ruangan, tutor, dan dosen pendamping tidak boleh dobel jadwal
--    Catatan: tabel session hanya punya satu kolom waktu (session_date) tanpa jam
--    selesai, jadi "dobel" berarti tutor, dosen pendamping, atau ruangan yang sama
--    pada session_date yang persis sama.
CREATE OR REPLACE FUNCTION trg_fn_session_no_double_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'UPDATE'
       AND NEW.tutor_id = OLD.tutor_id
       AND NEW.advisor_id IS NOT DISTINCT FROM OLD.advisor_id
       AND NEW.room_id IS NOT DISTINCT FROM OLD.room_id
       AND NEW.session_date = OLD.session_date THEN
        RETURN NEW;
    END IF;

    PERFORM pg_advisory_xact_lock(hashtext('session-tutor:' || NEW.tutor_id));

    IF EXISTS (
        SELECT 1 FROM session
        WHERE tutor_id     = NEW.tutor_id
          AND session_date = NEW.session_date
          AND session_id IS DISTINCT FROM NEW.session_id
    ) THEN
        RAISE EXCEPTION 'Tutor % sudah memiliki sesi lain pada %', NEW.tutor_id, NEW.session_date;
    END IF;

    IF NEW.advisor_id IS NOT NULL THEN
        PERFORM pg_advisory_xact_lock(hashtext('session-advisor:' || NEW.advisor_id));

        IF EXISTS (
            SELECT 1 FROM session
            WHERE advisor_id   = NEW.advisor_id
              AND session_date = NEW.session_date
              AND session_id IS DISTINCT FROM NEW.session_id
        ) THEN
            RAISE EXCEPTION 'Dosen pendamping % sudah mendampingi sesi lain pada %', NEW.advisor_id, NEW.session_date;
        END IF;
    END IF;

    IF NEW.room_id IS NOT NULL THEN
        PERFORM pg_advisory_xact_lock(hashtext('session-room:' || NEW.room_id));

        IF EXISTS (
            SELECT 1 FROM session
            WHERE room_id      = NEW.room_id
              AND session_date = NEW.session_date
              AND session_id IS DISTINCT FROM NEW.session_id
        ) THEN
            RAISE EXCEPTION 'Ruangan % sudah dipakai sesi lain pada %', NEW.room_id, NEW.session_date;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_session_no_double_booking ON session;
CREATE TRIGGER trg_session_no_double_booking
    BEFORE INSERT OR UPDATE OF tutor_id, advisor_id, room_id, session_date ON session
    FOR EACH ROW EXECUTE FUNCTION trg_fn_session_no_double_booking();


-- 5. EC13 - Kuota sesi tidak boleh melebihi kapasitas ruangan
--    Tambahan (satu blok kecil di akhir fungsi): saat UPDATE, kuota efektif tidak
--    boleh turun di bawah jumlah pendaftar Confirmed. Hapus blok itu jika tidak diinginkan.
CREATE OR REPLACE FUNCTION trg_fn_session_capacity_check()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_room_capacity  INTEGER;
    v_limit          INTEGER;
    v_confirmed      INTEGER;
BEGIN
    -- saat UPDATE, periksa hanya jika ruangan atau kuota berubah
    IF TG_OP = 'UPDATE'
       AND NEW.room_id IS NOT DISTINCT FROM OLD.room_id
       AND NEW.max_capacity IS NOT DISTINCT FROM OLD.max_capacity THEN
        RETURN NEW;
    END IF;

    IF NEW.room_id IS NOT NULL THEN
        SELECT capacity INTO v_room_capacity FROM room WHERE room_id = NEW.room_id;
    END IF;

    IF NEW.max_capacity IS NOT NULL
       AND v_room_capacity IS NOT NULL
       AND NEW.max_capacity > v_room_capacity THEN
        RAISE EXCEPTION 'Kuota sesi (%) melebihi kapasitas ruangan % (%)',
            NEW.max_capacity, NEW.room_id, v_room_capacity;
    END IF;

    -- tambahan: kuota efektif tidak boleh di bawah jumlah pendaftar Confirmed
    IF TG_OP = 'UPDATE' THEN
        v_limit := LEAST(NEW.max_capacity, v_room_capacity);

        IF v_limit IS NOT NULL THEN
            SELECT COUNT(*) INTO v_confirmed
            FROM regis
            WHERE session_id = NEW.session_id
              AND status = 'Confirmed';

            IF v_confirmed > v_limit THEN
                RAISE EXCEPTION 'Kuota efektif (%) lebih kecil dari jumlah pendaftar Confirmed (%) pada sesi %',
                    v_limit, v_confirmed, NEW.session_id;
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_session_capacity_check ON session;
CREATE TRIGGER trg_session_capacity_check
    BEFORE INSERT OR UPDATE OF room_id, max_capacity ON session
    FOR EACH ROW EXECUTE FUNCTION trg_fn_session_capacity_check();


-- 6. EC14 - Pendaftaran tidak boleh dilakukan setelah sesi lewat
--    Catatan: karena tidak ada jam selesai, "lewat" berarti session_date sudah terlewati.
--    Menggunakan waktu WIB (Asia/Jakarta) agar akurat saat di-deploy di Supabase (UTC).
CREATE OR REPLACE FUNCTION trg_fn_regis_deadline()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_session_date TIMESTAMP;
BEGIN
    SELECT session_date INTO v_session_date
    FROM session
    WHERE session_id = NEW.session_id;

    IF v_session_date IS NOT NULL AND v_session_date <= (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Jakarta') THEN
        RAISE EXCEPTION 'Pendaftaran ditutup: sesi % sudah lewat (waktu sesi %)',
            NEW.session_id, v_session_date;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_regis_deadline ON regis;
CREATE TRIGGER trg_regis_deadline
    BEFORE INSERT ON regis
    FOR EACH ROW EXECUTE FUNCTION trg_fn_regis_deadline();


-- 7. EC15 - Feedback hanya untuk peserta yang hadir (Present atau Late)
CREATE OR REPLACE FUNCTION trg_fn_feedback_attendance_check()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_status VARCHAR(20);
BEGIN
    SELECT status INTO v_status
    FROM attendance
    WHERE regis_id = NEW.regis_id;

    IF v_status IS NULL OR v_status NOT IN ('Present', 'Late') THEN
        RAISE EXCEPTION 'Feedback hanya untuk peserta yang hadir (regis_id=%, kehadiran=%)',
            NEW.regis_id, COALESCE(v_status, 'belum tercatat');
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_feedback_attendance_check ON feedback;
CREATE TRIGGER trg_feedback_attendance_check
    BEFORE INSERT OR UPDATE OF regis_id ON feedback
    FOR EACH ROW EXECUTE FUNCTION trg_fn_feedback_attendance_check();

COMMIT;
