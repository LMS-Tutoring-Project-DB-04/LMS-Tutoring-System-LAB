-- ============================================================================
--  03 - VIEWS
--  Bisa dijalankan ulang kapan saja (CREATE OR REPLACE).
-- ============================================================================

BEGIN;

DROP VIEW IF EXISTS v_session_summary;

CREATE OR REPLACE VIEW v_session_summary AS
SELECT
    se.session_id,
    se.topic_title,
    sb.subject_id,
    sb.subject_name,
    m.major_id,
    m.major_name,
    se.tutor_id,
    t.full_name                                                          AS tutor,
    t.full_name                                                          AS tutor_name,
    se.advisor_id,
    adv.full_name                                                        AS advisor_name,
    se.room_id,
    rm.room_name,
    se.session_date,
    COUNT(DISTINCT r.regis_id)                                           AS jumlah_pendaftar,
    COUNT(DISTINCT r.regis_id) FILTER (WHERE r.status = 'Confirmed')     AS jumlah_confirmed,
    COUNT(DISTINCT r.regis_id) FILTER (WHERE r.status = 'Waiting List')  AS jumlah_waiting_list,
    ROUND(AVG(f.rating), 2)                                              AS rata_rata_rating,
    se.max_capacity,
    LEAST(se.max_capacity, rm.capacity)                                  AS kuota_efektif
FROM session se
JOIN subject sb            ON sb.subject_id = se.subject_id
JOIN major m               ON m.major_id    = sb.major_id
JOIN tutor t               ON t.tutor_id    = se.tutor_id
LEFT JOIN tutor adv        ON adv.tutor_id  = se.advisor_id
LEFT JOIN room rm          ON rm.room_id    = se.room_id
LEFT JOIN regis r          ON r.session_id  = se.session_id
LEFT JOIN feedback f       ON f.regis_id    = r.regis_id
GROUP BY
    se.session_id,
    se.topic_title,
    sb.subject_id,
    sb.subject_name,
    m.major_id,
    m.major_name,
    se.tutor_id,
    t.full_name,
    se.advisor_id,
    adv.full_name,
    se.room_id,
    rm.room_name,
    se.session_date,
    se.max_capacity,
    rm.capacity;

COMMIT;
