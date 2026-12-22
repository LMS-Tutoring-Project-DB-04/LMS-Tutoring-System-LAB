-- ============================================================================
--  01 - SCHEMA (tabel + index)
--  Catatan: tidak bisa dijalankan dua kali. Untuk bangun ulang, jalankan 00_reset.sql dulu.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. MASTER DATA
-- ============================================================================

CREATE TABLE major (
    major_id    VARCHAR(11) NOT NULL,
    major_name  VARCHAR(50) NOT NULL,

    CONSTRAINT pk_major      PRIMARY KEY (major_id),
    CONSTRAINT uq_major_name UNIQUE (major_name)
);

CREATE TABLE room (
    room_id    VARCHAR(11) NOT NULL,
    room_name  VARCHAR(50) NOT NULL,
    building   VARCHAR(50) NOT NULL,
    capacity   INTEGER     NOT NULL,

    CONSTRAINT pk_room          PRIMARY KEY (room_id),
    CONSTRAINT ck_room_capacity CHECK (capacity > 0)
);

CREATE TABLE subject (
    subject_id    VARCHAR(11)  NOT NULL,
    major_id      VARCHAR(11)  NOT NULL,
    subject_name  VARCHAR(100) NOT NULL,

    CONSTRAINT pk_subject       PRIMARY KEY (subject_id),
    CONSTRAINT fk_subject_major FOREIGN KEY (major_id) REFERENCES major (major_id)
);

CREATE TABLE tutor_manager (
    manager_id    VARCHAR(11)  NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL,
    phone_number  VARCHAR(15),

    CONSTRAINT pk_tutor_manager       PRIMARY KEY (manager_id),
    CONSTRAINT uq_tutor_manager_email UNIQUE (email)
);


-- ============================================================================
-- 2. USERS
-- ============================================================================

CREATE TABLE student (
    student_id      VARCHAR(11)  NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(100) NOT NULL,
    phone_number    VARCHAR(15),
    major_id        VARCHAR(11)  NOT NULL,
    binusian_year   INTEGER,

    CONSTRAINT pk_student       PRIMARY KEY (student_id),
    CONSTRAINT uq_student_email UNIQUE (email),
    CONSTRAINT fk_student_major FOREIGN KEY (major_id) REFERENCES major (major_id)
);

CREATE TABLE tutor (
    tutor_id      VARCHAR(11)  NOT NULL,
    manager_id    VARCHAR(11),
    major_id      VARCHAR(11),
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(100) NOT NULL,
    phone_number  VARCHAR(15),
    expertise     VARCHAR(100) NOT NULL,

    CONSTRAINT pk_tutor         PRIMARY KEY (tutor_id),
    CONSTRAINT uq_tutor_email   UNIQUE (email),
    CONSTRAINT fk_tutor_manager FOREIGN KEY (manager_id) REFERENCES tutor_manager (manager_id),
    CONSTRAINT fk_tutor_major   FOREIGN KEY (major_id)   REFERENCES major (major_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);


-- ============================================================================
-- 3. SESSION & LEARNING MATERIAL
-- ============================================================================

CREATE TABLE session (
    session_id    VARCHAR(11)  NOT NULL,
    tutor_id      VARCHAR(11)  NOT NULL,
    advisor_id    VARCHAR(11),
    subject_id    VARCHAR(11)  NOT NULL,
    room_id       VARCHAR(11),
    topic_title   VARCHAR(150) NOT NULL,
    session_date  TIMESTAMP    NOT NULL,
    max_capacity  INTEGER      DEFAULT 30,

    CONSTRAINT pk_session                      PRIMARY KEY (session_id),
    CONSTRAINT ck_session_max_capacity         CHECK (max_capacity > 0),
    CONSTRAINT ck_session_advisor_requires_tutor CHECK (advisor_id IS NULL OR tutor_id IS NOT NULL),
    CONSTRAINT fk_session_tutor                FOREIGN KEY (tutor_id)   REFERENCES tutor (tutor_id),
    CONSTRAINT fk_session_advisor              FOREIGN KEY (advisor_id) REFERENCES tutor (tutor_id),
    CONSTRAINT fk_session_subject              FOREIGN KEY (subject_id) REFERENCES subject (subject_id),
    CONSTRAINT fk_session_room                 FOREIGN KEY (room_id)    REFERENCES room (room_id)
);

CREATE TABLE learning_material (
    material_id    VARCHAR(11)  NOT NULL,
    session_id     VARCHAR(11)  NOT NULL,
    title          VARCHAR(150) NOT NULL,
    material_type  VARCHAR(20),
    material_url   VARCHAR(255),

    CONSTRAINT pk_learning_material      PRIMARY KEY (material_id),
    CONSTRAINT ck_learning_material_type CHECK (material_type IN ('Slide', 'PDF', 'Video', 'Link')),
    CONSTRAINT fk_learning_material_session
        FOREIGN KEY (session_id) REFERENCES session (session_id) ON DELETE CASCADE
);


-- ============================================================================
-- 4. REGISTRATION, ATTENDANCE & FEEDBACK
-- ============================================================================

CREATE TABLE regis (
    regis_id    VARCHAR(11) NOT NULL,
    student_id  VARCHAR(11) NOT NULL,
    session_id  VARCHAR(11) NOT NULL,
    regis_date  TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    status      VARCHAR(20) DEFAULT 'Confirmed',

    CONSTRAINT pk_regis                 PRIMARY KEY (regis_id),
    CONSTRAINT uq_regis_student_session UNIQUE (student_id, session_id),
    CONSTRAINT ck_regis_status          CHECK (status IN ('Confirmed', 'Waiting List')),
    CONSTRAINT fk_regis_student         FOREIGN KEY (student_id) REFERENCES student (student_id) ON DELETE CASCADE,
    CONSTRAINT fk_regis_session         FOREIGN KEY (session_id) REFERENCES session (session_id) ON DELETE CASCADE
);

CREATE TABLE attendance (
    attendance_id  VARCHAR(11) NOT NULL,
    regis_id       VARCHAR(11) NOT NULL,
    check_in_time  TIMESTAMP,
    status         VARCHAR(20) DEFAULT 'Absent',

    CONSTRAINT pk_attendance          PRIMARY KEY (attendance_id),
    CONSTRAINT uq_attendance_regis    UNIQUE (regis_id),
    CONSTRAINT ck_attendance_status   CHECK (status IN ('Present', 'Absent', 'Late')),
    CONSTRAINT fk_attendance_regis    FOREIGN KEY (regis_id) REFERENCES regis (regis_id) ON DELETE CASCADE
);

CREATE TABLE feedback (
    feedback_id  VARCHAR(11) NOT NULL,
    regis_id     VARCHAR(11) NOT NULL,
    rating       INTEGER,
    comments     TEXT,
    created_at   TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_feedback        PRIMARY KEY (feedback_id),
    CONSTRAINT uq_feedback_regis  UNIQUE (regis_id),
    CONSTRAINT ck_feedback_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT fk_feedback_regis  FOREIGN KEY (regis_id) REFERENCES regis (regis_id) ON DELETE CASCADE
);


-- ============================================================================
-- 5. INDEXES (untuk kolom FK yang belum tercover PK/UNIQUE)
-- ============================================================================

CREATE INDEX idx_subject_major_id           ON subject (major_id);
CREATE INDEX idx_student_major_id           ON student (major_id);
CREATE INDEX idx_tutor_manager_id           ON tutor (manager_id);
CREATE INDEX idx_tutor_major_id             ON tutor (major_id);
CREATE INDEX idx_session_tutor_id           ON session (tutor_id);
CREATE INDEX idx_session_advisor_id         ON session (advisor_id);
CREATE INDEX idx_session_subject_id         ON session (subject_id);
CREATE INDEX idx_session_room_id            ON session (room_id);
CREATE INDEX idx_learning_material_session  ON learning_material (session_id);
CREATE INDEX idx_regis_session_id           ON regis (session_id);

COMMIT;
