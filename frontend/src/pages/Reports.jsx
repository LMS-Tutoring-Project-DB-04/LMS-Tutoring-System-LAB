import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Users, Star, AlertCircle, ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import TutorDialogueBox from '../components/TutorDialogueBox';

export default function Reports() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isTutor = user?.role === 'tutor';

  const [rows, setRows] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadReports() {
      try {
        setLoading(true);
        setError('');

        const url =
          isTutor && user?.user_id
            ? `/sessions?tutor_id=${encodeURIComponent(user.user_id)}`
            : '/reports/sessions';

        const [repRes, ratingRes, tutRes] = await Promise.all([
          apiRequest(url),
          isTutor && user?.user_id
            ? apiRequest(`/tutors/${user.user_id}/rating`).catch(() => ({ data: null }))
            : Promise.resolve({ data: null }),
          !isTutor ? apiRequest('/tutors').catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
        ]);

        if (!isMounted) return;
        setRows(repRes.data || []);
        setTutors(tutRes.data || []);

        const rawRating =
          ratingRes?.data?.avgrating ??
          ratingRes?.data?.rata_rata_rating ??
          ratingRes?.rata_rata_rating ??
          (typeof ratingRes?.data === 'number' || typeof ratingRes?.data === 'string'
            ? ratingRes.data
            : null);
        setAvgRating(rawRating !== null && rawRating !== undefined ? Number(rawRating) : null);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadReports();
    return () => {
      isMounted = false;
    };
  }, [user, isTutor]);

  const totalCapacity = rows.reduce(
    (sum, r) => sum + Number(r.kuota_efektif ?? r.max_capacity ?? 0),
    0
  );
  const totalEnrolled = rows.reduce(
    (sum, r) => sum + Number(r.jumlah_confirmed ?? r.jumlah_pendaftar ?? 0),
    0
  );
  const totalWaitlist = rows.reduce(
    (sum, r) => sum + Number(r.jumlah_waiting_list ?? 0),
    0
  );
  const totalRemaining = Math.max(0, totalCapacity - totalEnrolled);
  const occupancyPct = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#D8CEB8] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="type-meta text-[#2E6F65]">CHAPTER 04 // SESSION ANALYTICS</span>
          <h1 className="type-section text-[#25252B] mt-1">
            Laporan Rekapitulasi Sesi
          </h1>
        </div>
        <span className="px-3 py-1.5 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#9A3412] type-meta">
          {isTutor ? `SCOPE // ${(user?.full_name || user?.user_id || 'TUTOR').toUpperCase()}` : 'SCOPE // SELURUH SESI'}
        </span>
      </div>

      {error && (
        <div className="p-3.5 rounded-xs bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Kartu Ringkasan KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#25252B] rounded-xs p-5 stationery-shadow">
          <span className="type-meta text-[#57534E]">TOTAL CONFIRMED</span>
          <p className="text-3xl font-semibold text-[#25252B] mt-2">
            {loading ? '—' : totalEnrolled}
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            Dari {rows.length} sesi tercatat
            {!loading && totalWaitlist > 0 ? ` (+${totalWaitlist} Waitlist)` : ''}
          </p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#2E6F65] rounded-xs p-5 stationery-shadow">
          <span className="type-meta text-[#57534E]">KAPASITAS EFEKTIF</span>
          <p className="text-3xl font-semibold text-[#2E6F65] mt-2">
            {loading ? '—' : totalCapacity}
          </p>
          <p className="text-xs text-[#57534E] mt-1">Tingkat keterisian {occupancyPct}%</p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#D96B27] rounded-xs p-5 stationery-shadow">
          <span className="type-meta text-[#57534E]">SISA KURSI</span>
          <p className="text-3xl font-semibold text-[#D96B27] mt-2">
            {loading ? '—' : totalRemaining}
          </p>
          <p className="text-xs text-[#57534E] mt-1">Akumulasi kursi kosong</p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#B45309] rounded-xs p-5 stationery-shadow">
          <span className="type-meta text-[#57534E]">
            {isTutor ? 'AVG RATING SAYA' : 'STATUS DATA'}
          </span>
          <p className="text-3xl font-semibold text-[#B45309] mt-2 inline-flex items-center gap-1.5">
            {isTutor ? (
              <>
                <Star className="w-6 h-6 fill-[#B45309]" />
                {avgRating !== null && !Number.isNaN(avgRating) ? avgRating.toFixed(2) : '—'}
              </>
            ) : (
              `${occupancyPct}%`
            )}
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            {isTutor ? 'Hasil avgrating() database' : 'Rasio okupansi keseluruhan'}
          </p>
        </div>
      </div>

      {/* Tabel Rekapitulasi per Sesi */}
      <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F3EDE2] border-b border-[#D8CEB8] flex items-center justify-between">
          <span className="type-meta font-semibold text-[#25252B] inline-flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#D96B27]" />
            REKAPITULASI KAPASITAS & PENDAFTAR // V_SESSION_SUMMARY
          </span>
          <span className="type-meta text-[#57534E]">{rows.length} SESI</span>
        </div>

        {loading ? (
          <p className="type-body text-[#57534E] py-8 text-center">
            Menghitung rekapitulasi sesi...
          </p>
        ) : rows.length === 0 ? (
          <div className="p-6">
            <TutorDialogueBox
              speaker="HANA // ANALYST"
              chapterTag="EMPTY REPORT"
              variant="study"
              message="Belum ada data sesi yang dapat direkapitulasi untuk akun ini."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                  <th className="py-3 px-4">Sesi & Topik</th>
                  {!isTutor && <th className="py-3 px-4">Tutor</th>}
                  <th className="py-3 px-4">Confirmed / Kapasitas</th>
                  <th className="py-3 px-4">Sisa Kursi</th>
                  <th className="py-3 px-4">Okupansi</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4 text-right">Arsip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC8] text-sm">
                {rows.map((ses) => {
                  const cap = Number(ses.kuota_efektif ?? ses.max_capacity ?? 0);
                  const enrolled = Number(ses.jumlah_confirmed ?? ses.jumlah_pendaftar ?? 0);
                  const waitlist = Number(ses.jumlah_waiting_list ?? 0);
                  const remaining = Math.max(0, cap - enrolled);
                  const pct = cap > 0 ? Math.min(100, Math.round((enrolled / cap) * 100)) : 0;

                  return (
                    <tr key={ses.session_id} className="hover:bg-[#FAF7F2]">
                      <td className="py-3 px-4">
                        <span className="type-meta text-[#2E6F65] block">
                          {ses.session_id} // {ses.subject_name}
                        </span>
                        <p className="font-semibold text-[#25252B]">{ses.topic_title}</p>
                      </td>
                      {!isTutor && (
                        <td className="py-3 px-4 text-xs text-[#57534E]">
                          {ses.tutor_name || ses.tutor}
                        </td>
                      )}
                      <td className="py-3 px-4 text-xs text-[#25252B] font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#2E6F65]" />
                          {enrolled} / {cap}
                        </span>
                        {waitlist > 0 && (
                          <span className="block type-meta text-[#9A3412] mt-0.5">
                            +{waitlist} Waiting List
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`type-meta px-2 py-0.5 rounded-xs border ${
                            remaining > 0
                              ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
                              : 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]'
                          }`}
                        >
                          {remaining > 0 ? `${remaining} KURSI` : 'PENUH'}
                        </span>
                      </td>
                      <td className="py-3 px-4 w-36">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-xs bg-[#E6DEC8] overflow-hidden">
                            <div
                              className={`h-full ${pct >= 100 ? 'bg-[#D96B27]' : 'bg-[#2E6F65]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="type-meta text-[#57534E] w-8 text-right">{pct}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {ses.rata_rata_rating ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#D96B27]">
                            <Star className="w-3.5 h-3.5 fill-[#D96B27]" />
                            {Number(ses.rata_rata_rating).toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-[#A8A29E]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/sessions/${ses.session_id}`)}
                          className="px-2.5 py-1 rounded-xs bg-white hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Detail</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tabel Performa & Rating Tutor (Khusus Admin) */}
      {!isTutor && tutors.length > 0 && (
        <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F3EDE2] border-b border-[#D8CEB8] flex items-center justify-between">
            <span className="type-meta font-semibold text-[#25252B] inline-flex items-center gap-2">
              <Star className="w-4 h-4 text-[#D96B27]" />
              PERFORMA & RATING TUTOR // AVGRATING()
            </span>
            <span className="type-meta text-[#57534E]">{tutors.length} TUTOR</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF7F2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                  <th className="py-3 px-4">ID & Nama Tutor</th>
                  <th className="py-3 px-4">Keahlian</th>
                  <th className="py-3 px-4">Pembina</th>
                  <th className="py-3 px-4">Rata-rata Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC8]">
                {tutors.map((t) => (
                  <tr key={t.tutor_id} className="hover:bg-[#FAF7F2]">
                    <td className="py-3 px-4">
                      <span className="type-meta text-[#2E6F65] block">{t.tutor_id}</span>
                      <p className="font-semibold text-[#25252B] text-sm">{t.full_name}</p>
                    </td>
                    <td className="py-3 px-4 text-[#57534E]">{t.expertise}</td>
                    <td className="py-3 px-4 text-[#57534E]">{t.manager_name || '—'}</td>
                    <td className="py-3 px-4">
                      {t.avg_rating !== null && t.avg_rating !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#D96B27]">
                          <Star className="w-3.5 h-3.5 fill-[#D96B27]" />
                          {Number(t.avg_rating).toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-[#A8A29E]">Belum ada ulasan</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
