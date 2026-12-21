import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Calendar,
  Clock,
  MapPin,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  Star,
  MessageSquarePlus,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import { generateId } from '../utils/idGenerator';
import TutorDialogueBox from '../components/TutorDialogueBox';

export default function Sessions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isStudent = user?.role === 'student';
  const isTutor = user?.role === 'tutor';

  const [sessions, setSessions] = useState([]);
  const [regBySessionId, setRegBySessionId] = useState({});
  const [search, setSearch] = useState('');
  const [majorFilter, setMajorFilter] = useState('ALL');
  const [archiveTab, setArchiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // State form ulasan/rating inline di tab Lampau
  const [activeReviewRegisId, setActiveReviewRegisId] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSessions() {
      try {
        let sessionUrl = '/sessions';
        if (isStudent && user?.major_id) {
          sessionUrl = `/sessions?major_id=${encodeURIComponent(user.major_id)}`;
        } else if (isTutor && user?.user_id) {
          sessionUrl = `/sessions?tutor_id=${encodeURIComponent(user.user_id)}`;
        }

        const res = await apiRequest(sessionUrl);
        const regMap = {};

        if (isStudent && user?.user_id) {
          const regRes = await apiRequest(`/students/${user.user_id}/registrations`);
          (regRes.data || []).forEach((r) => {
            const status = r.regis_status ?? r.status;
            if (status !== 'Cancelled') {
              regMap[r.session_id] = { ...r, status };
            }
          });
        }

        if (!isMounted) return;
        setSessions(res.data || []);
        setRegBySessionId(regMap);
      } catch (err) {
        if (isMounted) {
          setFeedback({ type: 'error', text: err.message });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadSessions();
    return () => {
      isMounted = false;
    };
  }, [user, isStudent, isTutor, refreshKey]);

  const handleRegister = async (sessionId) => {
    if (!isStudent) return;

    try {
      setRegisteringId(sessionId);
      setFeedback({ type: '', text: '' });

      const regisId = generateId('R');
      const res = await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify({
          regis_id: regisId,
          student_id: user.user_id,
          session_id: sessionId,
        }),
      });

      setFeedback({
        type: 'success',
        text: res.message || 'Pendaftaran sesi berhasil dicatat oleh sistem.',
      });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setRegisteringId('');
    }
  };

  const openReviewForm = (regisId) => {
    setActiveReviewRegisId(regisId);
    setRating(5);
    setComments('');
    setFeedback({ type: '', text: '' });
  };

  const handleSubmitReview = async (e, regisId) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      setFeedback({ type: '', text: '' });

      const feedbackId = generateId('F');
      const res = await apiRequest('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          feedback_id: feedbackId,
          regis_id: regisId,
          rating: Number(rating),
          comments: comments.trim() || null,
        }),
      });

      setFeedback({
        type: 'success',
        text: res.message || 'Feedback berhasil dikirim dan disimpan ke database.',
      });
      setActiveReviewRegisId('');
      setComments('');
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmittingReview(false);
    }
  };

  const majorOptions = Array.from(
    new Map(
      sessions
        .filter((s) => s.major_id && s.major_name)
        .map((s) => [s.major_id, s.major_name])
    ).entries()
  );

  // Filter tahap 1: Jurusan (khusus non-student) & kata kunci pencarian
  const baseFiltered = sessions.filter((ses) => {
    if (!isStudent && majorFilter !== 'ALL' && ses.major_id !== majorFilter) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    const tutorLabel = (ses.tutor_name || ses.tutor || '').toLowerCase();
    return (
      ses.topic_title?.toLowerCase().includes(q) ||
      ses.subject_name?.toLowerCase().includes(q) ||
      ses.major_name?.toLowerCase().includes(q) ||
      tutorLabel.includes(q)
    );
  });

  const now = new Date();
  const upcomingCount = baseFiltered.filter((s) => new Date(s.session_date) > now).length;
  const pastCount = baseFiltered.filter((s) => new Date(s.session_date) <= now).length;
  const registeredCount = baseFiltered.filter((s) => Boolean(regBySessionId[s.session_id])).length;

  const folderTabs = [
    { key: 'all', label: 'Semua', count: baseFiltered.length },
    { key: 'upcoming', label: 'Mendatang', count: upcomingCount },
    { key: 'past', label: 'Lampau', count: pastCount },
    ...(isStudent
      ? [{ key: 'registered', label: 'Sudah Terdaftar', count: registeredCount }]
      : []),
  ];

  // Filter tahap 2: Tab folder aktif
  const filteredSessions = baseFiltered.filter((ses) => {
    if (archiveTab === 'upcoming') return new Date(ses.session_date) > now;
    if (archiveTab === 'past') return new Date(ses.session_date) <= now;
    if (archiveTab === 'registered') return Boolean(regBySessionId[ses.session_id]);
    return true;
  });

  return (
    <div className="space-y-7">
      <div className="border-b border-[#D8CEB8] pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="type-meta text-[#2E6F65]">CHAPTER 02 // APPOINTMENT LOG</span>
          <h1 className="type-section text-[#25252B] mt-1">
            Katalog & Arsip Sesi Tutoring
          </h1>
        </div>

        {/* Filter Jurusan (khusus Admin) atau Badge Terkunci (Student / Tutor) + Pencarian */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          {isStudent ? (
            <span className="px-3 py-2 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65] type-meta shrink-0">
              PRODI // {(user?.major_name || user?.major_id || 'TERDAFTAR').toUpperCase()}
            </span>
          ) : isTutor ? (
            <span className="px-3 py-2 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#9A3412] type-meta shrink-0">
              TUTOR // {(user?.full_name || user?.user_id || 'TUTOR').toUpperCase()}
            </span>
          ) : (
            <select
              value={majorFilter}
              onChange={(e) => setMajorFilter(e.target.value)}
              aria-label="Filter Jurusan"
              className="px-3 py-2 rounded-xs bg-[#FFFDF9] border border-[#D8CEB8] text-xs font-medium text-[#25252B] focus:outline-none focus:border-[#D96B27]"
            >
              <option value="ALL">Semua Jurusan</option>
              {majorOptions.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          )}

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari topik, matkul, atau tutor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xs bg-[#FFFDF9] border border-[#D8CEB8] text-sm text-[#25252B] placeholder:text-stone-400 focus:outline-none focus:border-[#D96B27]"
            />
          </div>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`p-3.5 rounded-xs border text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Map Arsip dengan Folder-Tab Navbar */}
      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-2 relative z-10">
          <div className="flex flex-wrap items-end gap-1.5">
            <div className="px-4 py-2 rounded-t-xs bg-[#F3EDE2] border border-b-0 border-[#D8CEB8] type-meta font-semibold text-[#25252B] -mb-px">
              SESSION ARCHIVE // V_SESSION_SUMMARY
            </div>

            {folderTabs.map((tab) => {
              const isActive = archiveTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setArchiveTab(tab.key)}
                  className={`px-3.5 py-2 rounded-t-xs border border-b-0 type-meta transition-colors cursor-pointer -mb-px inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#FFFDF9] border-[#25252B] text-[#25252B] font-semibold'
                      : 'bg-[#F3EDE2]/60 border-transparent text-[#57534E] hover:bg-[#FFFDF9]/80 hover:border-[#D8CEB8] hover:text-[#25252B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-xs text-[10px] leading-none ${
                      isActive
                        ? 'bg-[#D96B27] text-white'
                        : 'bg-[#E6DEC8] text-[#57534E]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="type-meta text-[#57534E] pb-1.5 pr-1">
            {filteredSessions.length} RECORDS
          </span>
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-b-xs rounded-tr-xs p-5 sm:p-6 stationery-shadow">
          {loading ? (
            <p className="type-body text-[#57534E] py-6 text-center">
              Membuka berkas jadwal sesi...
            </p>
          ) : filteredSessions.length === 0 ? (
            <TutorDialogueBox
              speaker="HANA // ARCHIVIST"
              chapterTag="EMPTY RECORD"
              variant="ask"
              message={
                archiveTab === 'registered'
                  ? 'Kamu belum terdaftar pada sesi mana pun. Buka tab "Mendatang" untuk mengambil kursi.'
                  : 'Tidak ditemukan sesi pada tab folder atau kata kunci pencarian ini.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSessions.map((ses) => {
                const isPast = new Date(ses.session_date) <= now;
                const capacity = Number(ses.kuota_efektif || ses.max_capacity || 0);
                const sisaKursi = Math.max(0, capacity - Number(ses.jumlah_pendaftar || 0));
                const reg = regBySessionId[ses.session_id];
                const alreadyJoined = Boolean(reg);
                const hasFeedback = Boolean(reg?.feedback_id || reg?.rating);
                const canReview = isStudent && isPast && reg?.status === 'Confirmed' && !hasFeedback;
                const isReviewOpen = Boolean(reg && activeReviewRegisId === reg.regis_id);

                return (
                  <div
                    key={ses.session_id}
                    className={`bg-[#FAF7F2] border border-[#D8CEB8] border-l-4 rounded-xs p-4 flex flex-col justify-between gap-4 ${
                      isPast ? 'border-l-[#57534E]' : 'border-l-[#2E6F65]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="type-meta text-[#2E6F65] truncate">
                          {ses.major_name ? `${ses.major_name} // ` : ''}
                          {ses.subject_name}
                        </span>
                        <span
                          className={`type-meta px-2 py-0.5 rounded-xs border shrink-0 ${
                            isPast
                              ? 'bg-[#F3EDE2] border-[#D8CEB8] text-[#57534E]'
                              : sisaKursi > 0
                              ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
                              : 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]'
                          }`}
                        >
                          {isPast
                            ? 'SELESAI'
                            : sisaKursi > 0
                            ? `SISA ${sisaKursi} KURSI`
                            : 'WAITING LIST'}
                        </span>
                      </div>

                      <h2 className="text-base font-semibold text-[#25252B] mt-1.5">
                        {ses.topic_title}
                      </h2>

                      <div className="mt-3 pt-2.5 border-t border-dashed border-[#D8CEB8] grid grid-cols-2 gap-2 text-xs text-[#57534E]">
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <UserCheck className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                          <span className="truncate">{ses.tutor_name || ses.tutor}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#2E6F65] shrink-0" />
                          <span className="truncate">{ses.room_name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                          {new Date(ses.session_date).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#2E6F65] shrink-0" />
                          {new Date(ses.session_date).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          WIB
                        </span>
                      </div>

                      {/* Ringkasan ulasan yang sudah dikirim */}
                      {isPast && hasFeedback && (
                        <div className="mt-3 pt-2.5 border-t border-dashed border-[#D8CEB8] flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-[#FFFDF9] border border-[#D8CEB8] font-semibold text-[#D96B27]">
                            <Star className="w-3 h-3 fill-[#D96B27]" />
                            {reg.rating}/5
                          </span>
                          {reg.comments && <span className="italic line-clamp-1">"{reg.comments}"</span>}
                        </div>
                      )}
                    </div>

                    {/* Tombol Aksi */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => navigate(`/sessions/${ses.session_id}`)}
                        className="flex-1 py-2 px-3 rounded-xs bg-white hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
                      >
                        <span>Detail & Materi</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>

                      {isStudent && !isPast && (
                        <button
                          type="button"
                          disabled={alreadyJoined || registeringId === ses.session_id}
                          onClick={() => handleRegister(ses.session_id)}
                          className={`flex-1 py-2 px-3 rounded-xs text-xs font-semibold transition-colors cursor-pointer ${
                            alreadyJoined
                              ? 'bg-[#E6F2F0] text-[#2E6F65] border border-[#B8D8D2] cursor-default'
                              : 'bg-[#D96B27] hover:bg-[#BF5819] text-white'
                          }`}
                        >
                          {alreadyJoined
                            ? 'Sudah Terdaftar'
                            : registeringId === ses.session_id
                            ? 'Mendaftarkan...'
                            : sisaKursi > 0
                            ? 'Ambil Kursi'
                            : 'Masuk Waitlist'}
                        </button>
                      )}

                      {canReview && (
                        <button
                          type="button"
                          onClick={() =>
                            isReviewOpen
                              ? setActiveReviewRegisId('')
                              : openReviewForm(reg.regis_id)
                          }
                          className="flex-1 py-2 px-3 rounded-xs bg-[#2E6F65] hover:bg-[#23574F] text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          <span>{isReviewOpen ? 'Tutup Form' : 'Beri Ulasan'}</span>
                        </button>
                      )}
                    </div>

                    {/* Form Inline Rating & Feedback */}
                    {isReviewOpen && (
                      <form
                        onSubmit={(e) => handleSubmitReview(e, reg.regis_id)}
                        className="pt-3 border-t border-dashed border-[#D8CEB8] space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="type-meta text-[#57534E] mr-1">RATING:</span>
                          {[1, 2, 3, 4, 5].map((num) => (
                            <button
                              key={num}
                              type="button"
                              onClick={() => setRating(num)}
                              className={`px-2 py-1 rounded-xs border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                rating === num
                                  ? 'bg-[#D96B27] text-white border-[#D96B27]'
                                  : 'bg-white text-[#25252B] border-[#D8CEB8] hover:border-[#D96B27]'
                              }`}
                            >
                              <Star
                                className={`w-3 h-3 ${rating >= num ? 'fill-current' : ''}`}
                              />
                              {num}
                            </button>
                          ))}
                        </div>

                        <textarea
                          rows={2}
                          value={comments}
                          onChange={(e) => setComments(e.target.value)}
                          placeholder="Tulis ulasan atau masukan untuk kelas & tutor..."
                          className="w-full px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B] focus:outline-none focus:border-[#D96B27]"
                        />

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveReviewRegisId('')}
                            className="px-3 py-1 rounded-xs bg-white border border-[#D8CEB8] text-xs font-semibold text-[#57534E] cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            disabled={submittingReview}
                            className="px-3.5 py-1 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
