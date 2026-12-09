-- ============================================================================
--  02 - SEED DATA (data contoh)
--  Jalankan SETELAH 01_schema.sql dan SEBELUM 05_triggers.sql.
--  Alasan: data absensi lama (A0001-A0003) belum memenuhi aturan trigger absensi,
--  jadi harus masuk sebelum trigger dipasang.
-- ============================================================================

BEGIN;

-- ============================================================================
-- SEED DATA (urutan mengikuti dependensi FK)
-- ============================================================================

-- 1. Master Data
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

-- 2. Users
INSERT INTO student (student_id, full_name, email, phone_number, major_id, binusian_year) VALUES
    ('2902622030', 'Dave Thaddeus Wibowo',   'dave.wibowo@binus.ac.id',     '085745326140', 'MJ001', 29),
    ('2902616974', 'Talitha Maysa Nowa',     'talitha.nowa@binus.ac.id',    '082745344140', 'MJ001', 29),
    ('2902570424', 'Gerald Bryant Setiawan', 'gerald.setiawan@binus.ac.id', '085745326333', 'MJ001', 29),
    ('2902600001', 'Gita Permata',           'gita.permata@binus.ac.id',    NULL,           'MJ002', 29),
    ('2802600002', 'Andi Pratama',           'andi.pratama@binus.ac.id',    '081311112222', 'MJ003', 28);

INSERT INTO tutor (tutor_id, manager_id, full_name, phone_number, expertise) VALUES
    ('D6747', 'TM001', 'MILKHATUSSYAFAAH TAUFIQ',        '085745326555', 'S.T., M.T.'),
    ('D6394', 'TM001', 'ALDIKI FEBRIANTONO',             '085745326666', 'S.T., M.T.'),
    ('D5707', 'TM002', 'ELIZABETH PASKAHLIA GUNAWAN',    '085745326666', 'S.Kom., M.Cs.');

-- 3. Session & Learning Material
INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity) VALUES
    ('SE0001', 'D6747', 'S0001', 'RM001', 'GSLC for Database', '2026-07-05 00:00:00', 30),
    ('SE0002', 'D6394', 'S0002', 'RM002', 'GSLC for Physics',  '2026-08-02 00:00:00', 30),
    ('SE0003', 'D5707', 'S0003', 'RM003', 'GSLC for ADA',      '2026-09-06 00:00:00', 30);

INSERT INTO learning_material (material_id, session_id, title, material_type, material_url) VALUES
    ('LM001', 'SE0001', 'Slide ERD dan DDL',          'Slide', 'https://example.com/erd.pdf'),
    ('LM002', 'SE0001', 'Latihan SQL JOIN',           'PDF',   NULL),
    ('LM003', 'SE0003', 'Video Dynamic Programming',  'Video', 'https://example.com/dp');

-- 4. Registration, Attendance & Feedback
INSERT INTO regis (regis_id, student_id, session_id, regis_date, status) VALUES
    ('R0001', '2902622030', 'SE0001', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0002', '2902616974', 'SE0002', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0003', '2902570424', 'SE0003', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0004', '2902622030', 'SE0003', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0005', '2902600001', 'SE0001', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0006', '2802600002', 'SE0001', '2026-11-23 22:15:00.11473',  'Confirmed'),
    ('R0007', '2902616974', 'SE0001', '2026-11-26 22:33:19.607174', 'Confirmed');

INSERT INTO attendance (attendance_id, regis_id, check_in_time, status) VALUES
    ('A0001', 'R0001', NULL,                  'Late'),
    ('A0002', 'R0002', NULL,                  'Present'),
    ('A0003', 'R0003', NULL,                  'Present'),
    ('A0004', 'R0004', '2026-09-06 09:00:00', 'Present'),
    ('A0005', 'R0005', '2026-07-05 09:20:00', 'Late');

INSERT INTO feedback (feedback_id, regis_id, rating, comments, created_at) VALUES
    ('F0001', 'R0001', 5, 'This is the best subject ever', '2026-11-23 22:15:00.11473'),
    ('F0002', 'R0002', 4, 'This is a little difficult',    '2026-11-23 22:15:00.11473'),
    ('F0003', 'R0003', 3, 'ARRGGGGHHHH',                   '2026-11-23 22:15:00.11473'),
    ('F0004', 'R0005', 5, 'Penjelasannya jelas',           '2026-11-23 22:15:00.11473');

COMMIT;
