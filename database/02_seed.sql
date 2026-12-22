-- ============================================================================
--  02 - SEED DATA (data demo)
--  Jalankan SETELAH 01_schema.sql dan SEBELUM 05_triggers.sql.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. MASTER DATA
-- ============================================================================
INSERT INTO major (major_id, major_name) VALUES
    ('MJ001', 'Computer Science'),
    ('MJ002', 'Information Systems'),
    ('MJ003', 'Data Science'),
    ('MJ004', 'Business');

INSERT INTO room (room_id, room_name, building, capacity) VALUES
    ('RM001', 'Lab 701',   'Kampus Malang A', 30),
    ('RM002', 'Lab 702',   'Kampus Malang A', 25),
    ('RM003', 'Class 301', 'Kampus Malang B', 40),
    ('RM004', 'Class 302', 'Kampus Malang B', 35);

-- 3 mata kuliah per jurusan (total 12 subject)
INSERT INTO subject (subject_id, major_id, subject_name) VALUES
    -- Computer Science (MJ001)
    ('S0001', 'MJ001', 'Database Technology'),
    ('S0002', 'MJ001', 'Computational Physics'),
    ('S0003', 'MJ001', 'Algorithm Design and Analytics'),
    -- Information Systems (MJ002)
    ('S0004', 'MJ002', 'Enterprise Resource Planning'),
    ('S0005', 'MJ002', 'System Analysis and Design'),
    ('S0006', 'MJ002', 'IT Governance and Risk Management'),
    -- Data Science (MJ003)
    ('S0007', 'MJ003', 'Statistical Machine Learning'),
    ('S0008', 'MJ003', 'Data Visualization and Storytelling'),
    ('S0009', 'MJ003', 'Big Data Analytics'),
    -- Business (MJ004)
    ('S0010', 'MJ004', 'Principles of Management'),
    ('S0011', 'MJ004', 'Financial Accounting'),
    ('S0012', 'MJ004', 'Digital Marketing Strategy');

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
    ('2802600002', 'Andi Pratama',           'andi.pratama@binus.ac.id',    '081311112222', 'MJ003', 28),
    ('2902600003', 'Raka Wijaya',            'raka.wijaya@binus.ac.id',     '081322223333', 'MJ004', 29);

-- Dosen pendamping lama + Peer Tutor (Dave & Talitha = Dual Role Student & Tutor)
INSERT INTO tutor (tutor_id, manager_id, major_id, full_name, email, phone_number, expertise) VALUES
    ('D6747', 'TM001', 'MJ001', 'MILKHATUSSYAFAAH TAUFIQ',     'milkhatussyafaah@binus.ac.id', '085745326555', 'Database & Systems (Dosen Pendamping)'),
    ('D6394', 'TM001', 'MJ001', 'ALDIKI FEBRIANTONO',          'aldiki@binus.ac.id',           '085745326666', 'Computational Physics (Dosen Pendamping)'),
    ('D5707', 'TM002', 'MJ001', 'ELIZABETH PASKAHLIA GUNAWAN', 'elizabeth@binus.ac.id',        '085745326777', 'Algorithms & CS (Dosen Pendamping)'),
    ('T0001', 'TM001', 'MJ001', 'Dave Thaddeus Wibowo',        'dave.wibowo@binus.ac.id',      '085745326140', 'Database & Algorithms (Peer Tutor)'),
    ('T0002', 'TM002', 'MJ001', 'Talitha Maysa Nowa',          'talitha.nowa@binus.ac.id',     '082745344140', 'Database, OOP & UI Systems (Peer Tutor)');


-- ============================================================================
-- 3. SESSION & LEARNING MATERIAL
-- ============================================================================
INSERT INTO session (session_id, tutor_id, subject_id, room_id, topic_title, session_date, max_capacity) VALUES
    -- Sesi Historis (Sudah Selesai -> untuk demo riwayat, absensi, dan feedback)
    ('SE0001', 'D6747', 'S0001', 'RM001', 'GSLC for Database',                           '2026-07-05 09:00:00', 30),
    ('SE0002', 'D6394', 'S0002', 'RM002', 'GSLC for Physics',                            '2026-08-02 09:00:00', 25),
    ('SE0003', 'D5707', 'S0003', 'RM003', 'GSLC for ADA',                                '2026-09-06 09:00:00', 30),
    ('SE0004', 'D6747', 'S0001', 'RM001', 'Workshop Trigger & Stored Procedure',         '2026-12-20 13:00:00', 25),

    -- Sesi Aktif Mendatang (Rentang 1 bulan: 22 Des 2026 – 20 Jan 2027)
    -- Computer Science (MJ001)
    ('SE0005', 'D5707', 'S0003', 'RM002', 'Persiapan UAS Algorithm Design',              '2026-12-22 10:00:00', 20),
    ('SE0006', 'D6394', 'S0002', 'RM002', 'Klinik Komputasi Numerik (Kuota Terbatas)',   '2026-12-24 14:00:00', 2),
    ('SE0007', 'T0002', 'S0001', 'RM001', 'Review SQL Query, View & Indexing',           '2026-12-28 13:00:00', 25),
    ('SE0008', 'T0001', 'S0003', 'RM003', 'Latihan Graph & Dynamic Programming',         '2027-01-05 10:00:00', 25),

    -- Information Systems (MJ002)
    ('SE0009', 'D6747', 'S0005', 'RM004', 'Pemodelan UML & Use Case Diagram',            '2027-01-08 09:00:00', 30),

    -- Data Science (MJ003)
    ('SE0010', 'D5707', 'S0007', 'RM001', 'Evaluasi Model Klasifikasi & Regresi',        '2027-01-12 13:00:00', 25),

    -- Business (MJ004)
    ('SE0011', 'D6747', 'S0011', 'RM004', 'Analisis Laporan Keuangan Dasar',             '2027-01-15 10:00:00', 30),
    ('SE0012', 'T0002', 'S0012', 'RM003', 'Strategi Digital Funnel & Brand Positioning', '2027-01-20 14:00:00', 30);

INSERT INTO learning_material (material_id, session_id, title, material_type, material_url) VALUES
    ('LM001', 'SE0001', 'Slide ERD dan DDL',               'Slide', 'https://example.com/erd.pdf'),
    ('LM002', 'SE0001', 'Latihan SQL JOIN',                'PDF',   NULL),
    ('LM003', 'SE0003', 'Video Dynamic Programming',       'Video', 'https://example.com/dp'),
    ('LM004', 'SE0004', 'Modul PL/pgSQL & Trigger',        'PDF',   'https://example.com/plpgsql.pdf'),
    ('LM005', 'SE0005', 'Bank Soal Graph & Greedy',        'Slide', 'https://example.com/ada-uas.pdf'),
    ('LM006', 'SE0007', 'Cheatsheet Index & Query Tuning', 'PDF',   'https://example.com/indexing.pdf'),
    ('LM007', 'SE0009', 'Template Use Case & Activity',    'Slide', 'https://example.com/uml-template.pdf'),
    ('LM008', 'SE0011', 'Worksheet Neraca & Laba Rugi',    'PDF',   'https://example.com/accounting.pdf');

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
    ('R0008', '2902622030', 'SE0004', '2026-12-10 09:00:00', 'Confirmed'),
    ('R0012', '2902616974', 'SE0004', '2026-12-12 10:00:00', 'Confirmed'),

    -- Registrasi Sesi Aktif SE0006 (kapasitas 2 penuh -> 1 Waiting List untuk uji auto-promote)
    ('R0009', '2902622030', 'SE0006', '2026-12-11 08:00:00', 'Confirmed'),
    ('R0010', '2902570424', 'SE0006', '2026-12-11 08:05:00', 'Confirmed'),
    ('R0011', '2802600002', 'SE0006', '2026-12-11 08:10:00', 'Waiting List'),

    -- Registrasi Sesi Mendatang Lainnya (agar beberapa email punya kelas aktif)
    ('R0013', '2902616974', 'SE0005', '2026-12-18 11:00:00', 'Confirmed'),
    ('R0014', '2902622030', 'SE0007', '2026-12-19 09:30:00', 'Confirmed'),
    ('R0015', '2902600001', 'SE0009', '2026-12-19 14:00:00', 'Confirmed'),
    ('R0016', '2802600002', 'SE0010', '2026-12-20 08:45:00', 'Confirmed'),
    ('R0017', '2902600003', 'SE0011', '2026-12-20 15:20:00', 'Confirmed');

INSERT INTO attendance (attendance_id, regis_id, check_in_time, status) VALUES
    ('A0001', 'R0001', NULL,                  'Late'),
    ('A0002', 'R0002', NULL,                  'Present'),
    ('A0003', 'R0003', NULL,                  'Present'),
    ('A0004', 'R0004', '2026-09-06 09:00:00', 'Present'),
    ('A0005', 'R0005', '2026-07-05 09:20:00', 'Late'),
    ('A0006', 'R0007', '2026-07-05 08:55:00', 'Present'),
    ('A0007', 'R0012', '2026-12-20 13:02:00', 'Present');

INSERT INTO feedback (feedback_id, regis_id, rating, comments, created_at) VALUES
    ('F0001', 'R0001', 5, 'This is the best subject ever', '2026-07-05 12:00:00'),
    ('F0002', 'R0002', 4, 'This is a little difficult',    '2026-08-02 12:15:00'),
    ('F0003', 'R0003', 3, 'ARRGGGGHHHH',                   '2026-09-06 11:45:00'),
    ('F0004', 'R0005', 5, 'Penjelasannya jelas',           '2026-07-05 13:00:00'),
    ('F0005', 'R0007', 5, 'Sangat membantu pahami JOIN',   '2026-07-05 13:30:00');

COMMIT;
