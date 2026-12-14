-- ============================================================================
--  02 - SEED DATA (data contoh)
--  Jalankan SETELAH 01_schema.sql dan SEBELUM 05_triggers.sql.
--  Alasan: data absensi lama (A0001-A0003) memiliki check_in_time NULL,
--  sehingga harus masuk sebelum trigger validasi absensi dipasang.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. MASTER DATA
-- ============================================================================
INSERT INTO major (major_id, major_name) VALUES
    ('MJ001', 'Computer Science'),
    ('MJ002', 'Information Systems'),
    ('MJ003', 'Data Science');

INSERT INTO room (room_id, room_name, building, capacity) VALUES
    ('RM001', 'Lab 701',   'Kampus Malang A', 30),
    ('RM002', 'Lab 702',   'Kampus Malang A', 25),
    ('RM003', 'Class 301', 'Kampus Malang B', 40);

INSERT INTO subject (subject_id, subject_name) VALUES
    ('S0001', 'Database Technology'),
    ('S0002', 'Computational Physics'),
    ('S0003', 'Algorithm Design and Analytics');

INSERT INTO tutor_manager (manager_id, full_name, email, phone_number) VALUES
    ('TM001', 'Manager Satu', 'manager.satu@binus.ac.id', '081200000001'),
    ('TM002', 'Manager Dua',  'manager.dua@binus.ac.id',  '081200000002');

-- ============================================================================
-- 2. USERS (Student & Tutor)
-- ============================================================================
INSERT INTO student (student_id, full_name, email, phone_number, major_id, binusian_year) VALUES
    ('2902622030', 'Dave Thaddeus Wibowo',   'dave.wibowo@binus.ac.id',     '085745326140', 'MJ001', 29),
    ('2902616974', 'Talitha Maysa Nowa',     'talitha.nowa@binus.ac.id',    '082745344140', 'MJ001', 29),
    ('2902570424', 'Gerald Bryant Setiawan', 'gerald.setiawan@binus.ac.id', '085745326333', 'MJ001', 29),
    ('2902600001', 'Gita Permata',           'gita.permata@binus.ac.id',    NULL,           'MJ002', 29),
    ('2802600002', 'Andi Pratama',           'andi.pratama@binus.ac.id',    '081311112222', 'MJ003', 28);

INSERT INTO tutor (tutor_id, manager_id, full_name, phone_number, expertise) VALUES
    ('D6747', 'TM001', 'MILKHATUSSYAFAAH TAUFIQ',     '085745326555', 'S.T., M.T.'),
    ('D6394', 'TM001', 'ALDIKI FEBRIANTONO',          '085745326666', 'S.T., M.T.'),
    ('D5707', 'TM002', 'ELIZABETH PASKAHLIA GUNAWAN', '085745326777', 'S.Kom., M.Cs.');

-- ============================================================================
-- 3. SESSION & LEARNING MATERIAL
-- ============================================================================
INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity) VALUES
    -- Sesi Historis (Sudah Selesai -> untuk demo riwayat, absensi, dan feedback)
    ('SE0001', 'D6747', 'S0001', 'RM001', 'GSLC for Database',                 '2026-07-05 09:00:00', 30),
    ('SE0002', 'D6394', 'S0002', 'RM002', 'GSLC for Physics',                  '2026-08-02 09:00:00', 25),
    ('SE0003', 'D5707', 'S0003', 'RM003', 'GSLC for ADA',                      '2026-09-06 09:00:00', 30),
    -- Sesi Aktif Mendatang (untuk demo pendaftaran baru & simulasi Waiting List)
    ('SE0004', 'D6747', 'S0001', 'RM001', 'Workshop Trigger & Stored Procedure', '2026-12-20 13:00:00', 25),
    ('SE0005', 'D5707', 'S0003', 'RM002', 'Persiapan UAS Algorithm Design',      '2026-12-22 10:00:00', 20),
    ('SE0006', 'D6394', 'S0002', 'RM002', 'Klinik Komputasi Numerik (Kuota Terbatas)', '2026-12-24 14:00:00', 2);

INSERT INTO learning_material (material_id, session_id, title, material_type, material_url) VALUES
    ('LM001', 'SE0001', 'Slide ERD dan DDL',               'Slide', 'https://example.com/erd.pdf'),
    ('LM002', 'SE0001', 'Latihan SQL JOIN',                'PDF',   NULL),
    ('LM003', 'SE0003', 'Video Dynamic Programming',       'Video', 'https://example.com/dp'),
    ('LM004', 'SE0004', 'Modul PL/pgSQL & Trigger',        'PDF',   'https://example.com/plpgsql.pdf'),
    ('LM005', 'SE0005', 'Bank Soal Graph & Greedy',        'Slide', 'https://example.com/ada-uas.pdf');

-- ============================================================================
-- 4. REGISTRATION, ATTENDANCE & FEEDBACK
-- ============================================================================
INSERT INTO regis (regis_id, student_id, session_id, regis_date, status) VALUES
    -- Registrasi Sesi Historis (regis_date sebelum session_date)
    ('R0001', '2902622030', 'SE0001', '2026-07-01 10:15:00', 'Confirmed'),
    ('R0002', '2902616974', 'SE0002', '2026-07-28 14:20:00', 'Confirmed'),
    ('R0003', '2902570424', 'SE0003', '2026-09-01 09:00:00', 'Confirmed'),
    ('R0004', '2902622030', 'SE0003', '2026-09-02 11:30:00', 'Confirmed'),
    ('R0005', '2902600001', 'SE0001', '2026-07-02 16:45:00', 'Confirmed'),
    ('R0006', '2802600002', 'SE0001', '2026-07-03 08:10:00', 'Confirmed'),
    ('R0007', '2902616974', 'SE0001', '2026-07-04 19:05:00', 'Confirmed'),
    -- Registrasi Sesi Aktif SE0004 (masih ada sisa kuota)
    ('R0008', '2902622030', 'SE0004', '2026-12-10 09:00:00', 'Confirmed'),
    -- Registrasi Sesi Aktif SE0006 (kapasitas 2 penuh -> 1 masuk Waiting List)
    ('R0009', '2902622030', 'SE0006', '2026-12-11 08:00:00', 'Confirmed'),
    ('R0010', '2902570424', 'SE0006', '2026-12-11 08:05:00', 'Confirmed'),
    ('R0011', '2802600002', 'SE0006', '2026-12-11 08:10:00', 'Waiting List');

INSERT INTO attendance (attendance_id, regis_id, check_in_time, status) VALUES
    ('A0001', 'R0001', NULL,                  'Late'),
    ('A0002', 'R0002', NULL,                  'Present'),
    ('A0003', 'R0003', NULL,                  'Present'),
    ('A0004', 'R0004', '2026-09-06 09:00:00', 'Present'),
    ('A0005', 'R0005', '2026-07-05 09:20:00', 'Late');

INSERT INTO feedback (feedback_id, regis_id, rating, comments, created_at) VALUES
    ('F0001', 'R0001', 5, 'This is the best subject ever', '2026-07-05 12:00:00'),
    ('F0002', 'R0002', 4, 'This is a little difficult',    '2026-08-02 12:15:00'),
    ('F0003', 'R0003', 3, 'ARRGGGGHHHH',                   '2026-09-06 11:45:00'),
    ('F0004', 'R0005', 5, 'Penjelasannya jelas',           '2026-07-05 13:00:00');

COMMIT;
