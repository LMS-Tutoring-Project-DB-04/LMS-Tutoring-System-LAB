-- ============================================================================
--  04 - FUNCTIONS & PROCEDURES
--  Isi   : 1. dasar (avgrating, regisstudent)  2. helper  3. CRUD lengkap (11 entitas)
--  Bisa dijalankan ulang kapan saja (CREATE OR REPLACE).
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. FUNCTION & PROCEDURE DASAR
-- ============================================================================

-- Rata-rata rating seorang tutor dari seluruh sesi yang diajarnya
CREATE OR REPLACE FUNCTION avgrating(tutorid VARCHAR)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
    avg_score DECIMAL(4, 2);
BEGIN
    SELECT AVG(f.rating)
    INTO avg_score
    FROM tutor t
    JOIN session s  ON s.tutor_id   = t.tutor_id
    JOIN regis r    ON r.session_id = s.session_id
    JOIN feedback f ON f.regis_id   = r.regis_id
    WHERE t.tutor_id = tutorid;

    RETURN avg_score;
END;
$$;

-- Mendaftarkan student ke sebuah sesi.
-- Status awal 'Confirmed'; trigger trg_regis_capacity (05_triggers.sql)
-- mengubahnya menjadi 'Waiting List' jika kuota sesi sudah penuh.
CREATE OR REPLACE PROCEDURE regisstudent(
    IN regisid    VARCHAR,
    IN studentid  VARCHAR,
    IN sessionid  VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO regis (regis_id, student_id, session_id, regis_date, status)
    VALUES (regisid, studentid, sessionid, CURRENT_TIMESTAMP, 'Confirmed');
END;
$$;


-- ============================================================================
-- 2. HELPER
-- ============================================================================

-- Kuota efektif sebuah sesi = yang terkecil antara max_capacity sesi dan kapasitas ruangan
CREATE OR REPLACE FUNCTION fn_session_limit(p_session_id VARCHAR)
RETURNS INTEGER
LANGUAGE sql
STABLE
AS $$
    SELECT LEAST(s.max_capacity, r.capacity)
    FROM session s
    LEFT JOIN room r ON r.room_id = s.room_id
    WHERE s.session_id = p_session_id;
$$;


-- ============================================================================
-- 3. CRUD
--    Create / Update / Delete -> PROCEDURE (CALL sp_xxx(...))
--    Read                     -> FUNCTION  (SELECT * FROM fn_get_xxx(...))
-- ============================================================================

-- ------------------------------------------------------------------ MAJOR --
CREATE OR REPLACE PROCEDURE sp_major_insert(p_major_id VARCHAR, p_major_name VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO major (major_id, major_name) VALUES (p_major_id, p_major_name);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_major_update(p_major_id VARCHAR, p_major_name VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE major SET major_name = p_major_name WHERE major_id = p_major_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Major % tidak ditemukan', p_major_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_major_delete(p_major_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM major WHERE major_id = p_major_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Major % tidak ditemukan', p_major_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_major(p_major_id VARCHAR DEFAULT NULL)
RETURNS TABLE (major_id VARCHAR, major_name VARCHAR)
LANGUAGE sql
STABLE
AS $$
    SELECT m.major_id, m.major_name
    FROM major m
    WHERE p_major_id IS NULL OR m.major_id = p_major_id
    ORDER BY m.major_id;
$$;


-- ------------------------------------------------------------------- ROOM --
CREATE OR REPLACE PROCEDURE sp_room_insert(
    p_room_id VARCHAR, p_room_name VARCHAR, p_building VARCHAR, p_capacity INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO room (room_id, room_name, building, capacity)
    VALUES (p_room_id, p_room_name, p_building, p_capacity);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_room_update(
    p_room_id VARCHAR, p_room_name VARCHAR, p_building VARCHAR, p_capacity INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE room
    SET room_name = p_room_name,
        building  = p_building,
        capacity  = p_capacity
    WHERE room_id = p_room_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Room % tidak ditemukan', p_room_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_room_delete(p_room_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM room WHERE room_id = p_room_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Room % tidak ditemukan', p_room_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_room(p_room_id VARCHAR DEFAULT NULL)
RETURNS TABLE (room_id VARCHAR, room_name VARCHAR, building VARCHAR, capacity INTEGER)
LANGUAGE sql
STABLE
AS $$
    SELECT r.room_id, r.room_name, r.building, r.capacity
    FROM room r
    WHERE p_room_id IS NULL OR r.room_id = p_room_id
    ORDER BY r.room_id;
$$;


-- ---------------------------------------------------------------- SUBJECT --
DROP PROCEDURE IF EXISTS sp_subject_insert(VARCHAR, VARCHAR);
DROP PROCEDURE IF EXISTS sp_subject_update(VARCHAR, VARCHAR);
DROP FUNCTION IF EXISTS fn_get_subject(VARCHAR);

CREATE OR REPLACE PROCEDURE sp_subject_insert(
    p_subject_id VARCHAR,
    p_major_id VARCHAR,
    p_subject_name VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO subject (subject_id, major_id, subject_name)
    VALUES (p_subject_id, p_major_id, p_subject_name);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_subject_update(
    p_subject_id VARCHAR,
    p_major_id VARCHAR,
    p_subject_name VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE subject
    SET major_id     = p_major_id,
        subject_name = p_subject_name
    WHERE subject_id = p_subject_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subject % tidak ditemukan', p_subject_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_subject_delete(p_subject_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM subject WHERE subject_id = p_subject_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Subject % tidak ditemukan', p_subject_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_subject(p_subject_id VARCHAR DEFAULT NULL)
RETURNS TABLE (
    subject_id   VARCHAR,
    major_id     VARCHAR,
    major_name   VARCHAR,
    subject_name VARCHAR
)
LANGUAGE sql
STABLE
AS $$
    SELECT s.subject_id, s.major_id, m.major_name, s.subject_name
    FROM subject s
    JOIN major m ON m.major_id = s.major_id
    WHERE p_subject_id IS NULL OR s.subject_id = p_subject_id
    ORDER BY s.subject_id;
$$;


-- ---------------------------------------------------------- TUTOR MANAGER --
CREATE OR REPLACE PROCEDURE sp_manager_insert(
    p_manager_id VARCHAR, p_full_name VARCHAR, p_email VARCHAR, p_phone_number VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO tutor_manager (manager_id, full_name, email, phone_number)
    VALUES (p_manager_id, p_full_name, p_email, p_phone_number);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_manager_update(
    p_manager_id VARCHAR, p_full_name VARCHAR, p_email VARCHAR, p_phone_number VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE tutor_manager
    SET full_name    = p_full_name,
        email        = p_email,
        phone_number = p_phone_number
    WHERE manager_id = p_manager_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tutor Manager % tidak ditemukan', p_manager_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_manager_delete(p_manager_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM tutor_manager WHERE manager_id = p_manager_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tutor Manager % tidak ditemukan', p_manager_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_manager(p_manager_id VARCHAR DEFAULT NULL)
RETURNS TABLE (manager_id VARCHAR, full_name VARCHAR, email VARCHAR, phone_number VARCHAR)
LANGUAGE sql
STABLE
AS $$
    SELECT tm.manager_id, tm.full_name, tm.email, tm.phone_number
    FROM tutor_manager tm
    WHERE p_manager_id IS NULL OR tm.manager_id = p_manager_id
    ORDER BY tm.manager_id;
$$;


-- ------------------------------------------------------------------ TUTOR --
DROP PROCEDURE IF EXISTS sp_tutor_insert(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR);
DROP PROCEDURE IF EXISTS sp_tutor_update(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR);
DROP PROCEDURE IF EXISTS sp_tutor_insert(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR);
DROP PROCEDURE IF EXISTS sp_tutor_update(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR);
DROP FUNCTION IF EXISTS fn_get_tutor(VARCHAR);

CREATE OR REPLACE PROCEDURE sp_tutor_insert(
    p_tutor_id     VARCHAR,
    p_manager_id   VARCHAR,
    p_full_name    VARCHAR,
    p_email        VARCHAR,
    p_phone_number VARCHAR,
    p_expertise    VARCHAR,
    p_major_id     VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO tutor (
        tutor_id, manager_id, major_id, full_name, email, phone_number, expertise
    )
    VALUES (
        p_tutor_id,
        NULLIF(TRIM(p_manager_id), ''),
        NULLIF(TRIM(p_major_id), ''),
        TRIM(p_full_name),
        TRIM(p_email),
        NULLIF(TRIM(p_phone_number), ''),
        TRIM(p_expertise)
    );
END;
$$;

CREATE OR REPLACE PROCEDURE sp_tutor_update(
    p_tutor_id     VARCHAR,
    p_manager_id   VARCHAR,
    p_full_name    VARCHAR,
    p_email        VARCHAR,
    p_phone_number VARCHAR,
    p_expertise    VARCHAR,
    p_major_id     VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE tutor
    SET manager_id   = NULLIF(TRIM(p_manager_id), ''),
        major_id     = NULLIF(TRIM(p_major_id), ''),
        full_name    = TRIM(p_full_name),
        email        = TRIM(p_email),
        phone_number = NULLIF(TRIM(p_phone_number), ''),
        expertise    = TRIM(p_expertise)
    WHERE tutor_id = p_tutor_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tutor % tidak ditemukan', p_tutor_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_tutor_delete(p_tutor_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM tutor WHERE tutor_id = p_tutor_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Tutor % tidak ditemukan', p_tutor_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_tutor(p_tutor_id VARCHAR DEFAULT NULL)
RETURNS TABLE (
    tutor_id     VARCHAR,
    manager_id   VARCHAR,
    manager_name VARCHAR,
    major_id     VARCHAR,
    major_name   VARCHAR,
    full_name    VARCHAR,
    email        VARCHAR,
    phone_number VARCHAR,
    expertise    VARCHAR,
    avg_rating   NUMERIC
)
LANGUAGE sql
STABLE
AS $$
    SELECT t.tutor_id,
           t.manager_id,
           tm.full_name AS manager_name,
           t.major_id,
           m.major_name,
           t.full_name,
           t.email,
           t.phone_number,
           t.expertise,
           avgrating(t.tutor_id) AS avg_rating
    FROM tutor t
    LEFT JOIN tutor_manager tm ON tm.manager_id = t.manager_id
    LEFT JOIN major m          ON m.major_id    = t.major_id
    WHERE p_tutor_id IS NULL OR t.tutor_id = p_tutor_id
    ORDER BY t.tutor_id;
$$;


-- ---------------------------------------------------------------- STUDENT --
CREATE OR REPLACE PROCEDURE sp_student_insert(
    p_student_id VARCHAR, p_full_name VARCHAR, p_email VARCHAR,
    p_phone_number VARCHAR, p_major_id VARCHAR, p_binusian_year INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO student (student_id, full_name, email, phone_number, major_id, binusian_year)
    VALUES (p_student_id, p_full_name, p_email, p_phone_number, p_major_id, p_binusian_year);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_student_update(
    p_student_id VARCHAR, p_full_name VARCHAR, p_email VARCHAR,
    p_phone_number VARCHAR, p_major_id VARCHAR, p_binusian_year INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE student
    SET full_name = p_full_name,
        email = p_email,
        phone_number = p_phone_number,
        major_id = p_major_id,
        binusian_year = p_binusian_year
    WHERE student_id = p_student_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % tidak ditemukan', p_student_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_student_delete(p_student_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM student WHERE student_id = p_student_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Student % tidak ditemukan', p_student_id;
    END IF;
END;
$$;

-- p_student_id NULL = semua student
CREATE OR REPLACE FUNCTION fn_get_student(p_student_id VARCHAR DEFAULT NULL)
RETURNS TABLE (
    student_id VARCHAR, full_name VARCHAR, email VARCHAR,
    phone_number VARCHAR, major_name VARCHAR, binusian_year INTEGER
)
LANGUAGE sql
STABLE
AS $$
    SELECT s.student_id, s.full_name, s.email, s.phone_number, m.major_name, s.binusian_year
    FROM student s
    JOIN major m ON m.major_id = s.major_id
    WHERE p_student_id IS NULL OR s.student_id = p_student_id
    ORDER BY s.student_id;
$$;


-- ---------------------------------------------------------------- SESSION --
DROP PROCEDURE IF EXISTS sp_session_insert(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, TIMESTAMP, INTEGER);
DROP PROCEDURE IF EXISTS sp_session_update(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, TIMESTAMP, INTEGER);
DROP PROCEDURE IF EXISTS sp_session_insert(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, TIMESTAMP, INTEGER, VARCHAR);
DROP PROCEDURE IF EXISTS sp_session_update(VARCHAR, VARCHAR, VARCHAR, VARCHAR, VARCHAR, TIMESTAMP, INTEGER, VARCHAR);

CREATE OR REPLACE PROCEDURE sp_session_insert(
    p_session_id   VARCHAR,
    p_tutor_id     VARCHAR,
    p_subject_id   VARCHAR,
    p_room_id      VARCHAR,
    p_topic_title  VARCHAR,
    p_session_date TIMESTAMP,
    p_max_capacity INTEGER DEFAULT 30,
    p_advisor_id   VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO session (
        session_id, tutor_id, advisor_id, subject_id, room_id, topic_title, session_date, max_capacity
    )
    VALUES (
        p_session_id, p_tutor_id, NULLIF(TRIM(p_advisor_id), ''),
        p_subject_id, NULLIF(TRIM(p_room_id), ''), TRIM(p_topic_title), p_session_date, p_max_capacity
    );
END;
$$;

CREATE OR REPLACE PROCEDURE sp_session_update(
    p_session_id   VARCHAR,
    p_tutor_id     VARCHAR,
    p_subject_id   VARCHAR,
    p_room_id      VARCHAR,
    p_topic_title  VARCHAR,
    p_session_date TIMESTAMP,
    p_max_capacity INTEGER,
    p_advisor_id   VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE session
    SET tutor_id     = p_tutor_id,
        advisor_id   = NULLIF(TRIM(p_advisor_id), ''),
        subject_id   = p_subject_id,
        room_id      = NULLIF(TRIM(p_room_id), ''),
        topic_title  = TRIM(p_topic_title),
        session_date = p_session_date,
        max_capacity = p_max_capacity
    WHERE session_id = p_session_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session % tidak ditemukan', p_session_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_session_delete(p_session_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM session WHERE session_id = p_session_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session % tidak ditemukan', p_session_id;
    END IF;
END;
$$;

-- Daftar peserta sebuah sesi beserta status registrasi, absensi, & ulasan
DROP FUNCTION IF EXISTS fn_get_session_participants(VARCHAR);

CREATE OR REPLACE FUNCTION fn_get_session_participants(p_session_id VARCHAR)
RETURNS TABLE (
    regis_id          VARCHAR,
    student_id        VARCHAR,
    full_name         VARCHAR,
    regis_status      VARCHAR,
    attendance_id     VARCHAR,
    attendance_status VARCHAR,
    check_in_time     TIMESTAMP,
    rating            INTEGER,
    comments          TEXT
)
LANGUAGE sql
STABLE
AS $$
    SELECT
        r.regis_id,
        st.student_id,
        st.full_name,
        r.status        AS regis_status,
        a.attendance_id,
        a.status        AS attendance_status,
        a.check_in_time,
        f.rating,
        f.comments
    FROM regis r
    JOIN student st        ON st.student_id = r.student_id
    LEFT JOIN attendance a ON a.regis_id    = r.regis_id
    LEFT JOIN feedback f   ON f.regis_id    = r.regis_id
    WHERE r.session_id = p_session_id
    ORDER BY r.regis_date, r.regis_id;
$$;


-- -------------------------------------------------------- LEARNING MATERIAL --
CREATE OR REPLACE PROCEDURE sp_material_insert(
    p_material_id VARCHAR, p_session_id VARCHAR, p_title VARCHAR,
    p_material_type VARCHAR, p_material_url VARCHAR DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO learning_material (material_id, session_id, title, material_type, material_url)
    VALUES (p_material_id, p_session_id, p_title, p_material_type, p_material_url);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_material_update(
    p_material_id VARCHAR, p_title VARCHAR, p_material_type VARCHAR, p_material_url VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE learning_material
    SET title = p_title,
        material_type = p_material_type,
        material_url = p_material_url
    WHERE material_id = p_material_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Material % tidak ditemukan', p_material_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_material_delete(p_material_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM learning_material WHERE material_id = p_material_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Material % tidak ditemukan', p_material_id;
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION fn_get_materials(p_session_id VARCHAR)
RETURNS TABLE (material_id VARCHAR, title VARCHAR, material_type VARCHAR, material_url VARCHAR)
LANGUAGE sql
STABLE
AS $$
    SELECT lm.material_id, lm.title, lm.material_type, lm.material_url
    FROM learning_material lm
    WHERE lm.session_id = p_session_id
    ORDER BY lm.material_id;
$$;


-- ------------------------------------------------------------------ REGIS --
-- Create : CALL regisstudent(regis_id, student_id, session_id)   (didefinisikan di bagian 1 file ini)

CREATE OR REPLACE PROCEDURE sp_regis_update_status(p_regis_id VARCHAR, p_status VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE regis SET status = p_status WHERE regis_id = p_regis_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Registrasi % tidak ditemukan', p_regis_id;
    END IF;
END;
$$;

-- Pembatalan (delete) -> trigger akan menaikkan antrian Waiting List
CREATE OR REPLACE PROCEDURE sp_regis_cancel(p_regis_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM regis WHERE regis_id = p_regis_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Registrasi % tidak ditemukan', p_regis_id;
    END IF;
END;
$$;

DROP FUNCTION IF EXISTS fn_get_student_regis(VARCHAR);

CREATE OR REPLACE FUNCTION fn_get_student_regis(p_student_id VARCHAR(11))
RETURNS TABLE (
    regis_id      VARCHAR(11),
    session_id    VARCHAR(11),
    topic_title   VARCHAR(150),
    session_date  TIMESTAMP,
    regis_status  VARCHAR(20),
    feedback_id   VARCHAR(11),
    rating        INTEGER,
    comments      TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        r.regis_id,
        r.session_id,
        s.topic_title,
        s.session_date,
        r.status AS regis_status,
        f.feedback_id,
        f.rating,
        f.comments
    FROM regis r
    JOIN session s ON s.session_id = r.session_id
    LEFT JOIN feedback f ON f.regis_id = r.regis_id
    WHERE r.student_id = p_student_id
    ORDER BY s.session_date ASC;
END;
$$;


-- ------------------------------------------------------------- ATTENDANCE --
CREATE OR REPLACE PROCEDURE sp_attendance_insert(
    p_attendance_id VARCHAR, p_regis_id VARCHAR, p_status VARCHAR,
    p_check_in_time TIMESTAMP DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO attendance (attendance_id, regis_id, check_in_time, status)
    VALUES (p_attendance_id, p_regis_id, p_check_in_time, p_status);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_attendance_update(
    p_attendance_id VARCHAR, p_status VARCHAR, p_check_in_time TIMESTAMP
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE attendance
    SET status = p_status,
        check_in_time = p_check_in_time
    WHERE attendance_id = p_attendance_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Attendance % tidak ditemukan', p_attendance_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_attendance_delete(p_attendance_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM attendance WHERE attendance_id = p_attendance_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Attendance % tidak ditemukan', p_attendance_id;
    END IF;
END;
$$;


-- --------------------------------------------------------------- FEEDBACK --
CREATE OR REPLACE PROCEDURE sp_feedback_insert(
    p_feedback_id VARCHAR, p_regis_id VARCHAR, p_rating INTEGER, p_comments TEXT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO feedback (feedback_id, regis_id, rating, comments)
    VALUES (p_feedback_id, p_regis_id, p_rating, p_comments);
END;
$$;

CREATE OR REPLACE PROCEDURE sp_feedback_update(
    p_feedback_id VARCHAR, p_rating INTEGER, p_comments TEXT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE feedback
    SET rating = p_rating,
        comments = p_comments
    WHERE feedback_id = p_feedback_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Feedback % tidak ditemukan', p_feedback_id;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_feedback_delete(p_feedback_id VARCHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    DELETE FROM feedback WHERE feedback_id = p_feedback_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Feedback % tidak ditemukan', p_feedback_id;
    END IF;
END;
$$;

COMMIT;
