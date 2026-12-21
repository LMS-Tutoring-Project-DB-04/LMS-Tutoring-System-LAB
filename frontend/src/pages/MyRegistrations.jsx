import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  Star,
  XCircle,
  ArrowUpRight,
  MessageSquarePlus,
  Filter,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import { generateId } from '../utils/idGenerator';
import TutorDialogueBox from '../components/TutorDialogueBox';
import ConfirmModal from '../components/ConfirmModal';

const STATUS_BADGE = {
  Confirmed: 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]',
  'Waiting List': 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]',
  Cancelled: 'bg-[#F3EDE2] border-[#D8CEB8] text-[#57534E]',
};

const DAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'Semua Status' },
  { key: 'Confirmed', label: 'Confirmed' },
  { key: 'Waiting List', label: 'Waiting List' },
  { key: 'Cancelled', label: 'Cancelled' },
];

function toDateKey(input) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildCalendarGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = [];

  // Hari akhir bulan sebelumnya
  for (let i = startWeekday - 1; i >= 0; i -= 1) {
    const d = new Date(year, month - 1, prevMonthDays - i);
    cells.push({ date: d, key: toDateKey(d), inCurrentMonth: false });
  }

  // Hari di bulan aktif
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, month, day);
    cells.push({ date: d, key: toDateKey(d), inCurrentMonth: true });
  }

  // Hari awal bulan berikutnya hingga kelipatan 7
  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    const d = new Date(year, month + 1, nextDay);
    cells.push({ date: d, key: toDateKey(d), inCurrentMonth: false });
    nextDay += 1;
  }

  return cells;
}

export default function MyRegistrations() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [registrations, setRegistrations] = useState([]);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [cancellingId, setCancellingId] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [feedbackBanner, setFeedbackBanner] = useState({ type: '', text: '' });

  // Form ulasan/rating inline
  const [activeReviewId, setActiveReviewId] = useState('');
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadRegistrations() {
      if (user?.role !== 'student' || !user?.user_id) {
        if (isMounted) {
          setRegistrations([]);
          setLoading(false);
        }
        return;
      }

      try {
        const res = await apiRequest(`/students/${user.user_id}/registrations`);
        if (!isMounted) return;
        setRegistrations(
          (res.data || []).map((r) => ({ ...r, status: r.regis_status ?? r.status }))
        );
      } catch (err) {
        if (isMounted) {
          setFeedbackBanner({ type: 'error', text: err.message });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRegistrations();
    return () => {
      isMounted = false;
    };
  }, [user, refreshKey]);

  const handlePrevMonth = () => {
    setSelectedDateKey('');
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDateKey('');
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey('');
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;

    try {
      setCancellingId(cancelTarget.regis_id);
      setFeedbackBanner({ type: '', text: '' });

      const res = await apiRequest(`/registrations/${cancelTarget.regis_id}`, {
        method: 'DELETE',
      });

      setFeedbackBanner({
        type: 'success',
        text: res.message || 'Pendaftaran berhasil dibatalkan.',
      });
      if (activeReviewId === cancelTarget.regis_id) {
        setActiveReviewId('');
      }
      setCancelTarget(null);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message });
    } finally {
      setCancellingId('');
    }
  };

  const openReviewForm = (regisId) => {
    setActiveReviewId(regisId);
    setRating(5);
    setComments('');
    setFeedbackBanner({ type: '', text: '' });
  };

  const handleSubmitReview = async (e, regisId) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      setFeedbackBanner({ type: '', text: '' });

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

      setFeedbackBanner({
        type: 'success',
        text: res.message || 'Terima kasih, ulasan berhasil dikirim.',
      });
      setActiveReviewId('');
      setComments('');
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message });
    } finally {
      setSubmittingReview(false);
    }
  };

  // Peta indikator warna per tanggal untuk mini-kalender
  const dotsByDate = useMemo(() => {
    const map = {};
    registrations.forEach((reg) => {
      if (!reg.session_date) return;
      const key = toDateKey(reg.session_date);
      if (!key) return;
      if (!map[key]) map[key] = new Set();
      map[key].add(reg.status);
    });
    return map;
  }, [registrations]);

  const calendarCells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  // Saring sesi berdasarkan bulan aktif (atau tanggal dipilih) dan filter status
  const visibleRegistrations = useMemo(() => {
    return registrations
      .filter((reg) => {
        if (statusFilter !== 'ALL' && reg.status !== statusFilter) return false;
        if (!reg.session_date) return true;
        const d = new Date(reg.session_date);
        const key = toDateKey(d);
        if (selectedDateKey) return key === selectedDateKey;
        return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
      })
      .sort((a, b) => new Date(a.session_date || 0) - new Date(b.session_date || 0));
  }, [registrations, statusFilter, selectedDateKey, viewYear, viewMonth]);

  // Kelompokkan per tanggal (gaya agenda BINUSMAYA)
  const groupedByDate = useMemo(() => {
    const groups = [];
    const indexMap = new Map();

    visibleRegistrations.forEach((reg) => {
      const key = reg.session_date ? toDateKey(reg.session_date) : 'unscheduled';
      if (!indexMap.has(key)) {
        indexMap.set(key, groups.length);
        groups.push({
          key,
          dateObj: reg.session_date ? new Date(reg.session_date) : null,
          items: [],
        });
      }
      groups[indexMap.get(key)].items.push(reg);
    });

    return groups;
  }, [visibleRegistrations]);

  const confirmedCount = registrations.filter((r) => r.status === 'Confirmed').length;
  const waitlistCount = registrations.filter((r) => r.status === 'Waiting List').length;

  if (user?.role !== 'student') {
    return (
      <div className="space-y-6">
        <div className="border-b border-[#D8CEB8] pb-5">
          <span className="type-meta text-[#2E6F65]">CHAPTER 03 // MY SCHEDULE</span>
          <h1 className="type-section text-[#25252B] mt-1">Jadwal & Jurnal Saya</h1>
        </div>
        <TutorDialogueBox
          speaker="HANA // GUIDE"
          chapterTag="ROLE NOTICE"
          variant="ask"
          message="Halaman ini khusus untuk peran Mahasiswa (Student). Jika akunmu memiliki akses ganda, kembali ke Dashboard lalu klik CHANGE pada kartu Active Role untuk berpindah ke Student."
          actionLabel="Kembali ke Dashboard"
          onAction={() => navigate('/dashboard')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#D8CEB8] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="type-meta text-[#2E6F65]">CHAPTER 03 // MY SCHEDULE</span>
          <h1 className="type-section text-[#25252B] mt-1">Jadwal & Jurnal Saya</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 type-meta text-[#57534E]">
          <span className="px-2.5 py-1 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65]">
            {confirmedCount} CONFIRMED
          </span>
          <span className="px-2.5 py-1 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#9A3412]">
            {waitlistCount} WAITING LIST
          </span>
        </div>
      </div>

      {/* Notifikasi Aksi */}
      {feedbackBanner.text && (
        <div
          className={`p-3.5 rounded-xs border text-xs flex items-center gap-2.5 ${
            feedbackBanner.type === 'success'
              ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {feedbackBanner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackBanner.text}</span>
        </div>
      )}

      {/* Toolbar Navigasi Bulan (Ala BINUSMAYA) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToday}
            className="px-3.5 py-1.5 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Today
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Bulan sebelumnya"
              className="p-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[#25252B] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Bulan berikutnya"
              className="p-1.5 rounded-full bg-[#FFFDF9] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[#25252B] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-lg font-semibold text-[#25252B] capitalize ml-1">
            {monthLabel}
          </h2>

          {selectedDateKey && (
            <button
              type="button"
              onClick={() => setSelectedDateKey('')}
              className="ml-2 px-2.5 py-1 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#9A3412] type-meta cursor-pointer"
            >
              Filter: {selectedDateKey} ×
            </button>
          )}
        </div>

        {/* Tombol Filter Status */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowFilterMenu((prev) => !prev)}
            className="px-3 py-1.5 rounded-xs bg-[#FFFDF9] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-[#D96B27]" />
            <span>
              {FILTER_OPTIONS.find((f) => f.key === statusFilter)?.label || 'Filter'}
            </span>
          </button>

          {showFilterMenu && (
            <div className="absolute right-0 mt-1.5 w-44 bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow z-20 py-1">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.key);
                    setShowFilterMenu(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer ${
                    statusFilter === opt.key
                      ? 'bg-[#FDECE2] text-[#9A3412] font-semibold'
                      : 'text-[#25252B] hover:bg-[#FAF7F2]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Layout 2 Kolom: Agenda Kiri + Mini Kalender Kanan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Kolom Kiri: Agenda Per Tanggal */}
        <div className="lg:col-span-9 bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow overflow-hidden">
          {loading ? (
            <p className="type-body text-[#57534E] py-10 text-center">
              Memuat jadwal pendaftaranmu...
            </p>
          ) : groupedByDate.length === 0 ? (
            <div className="p-6">
              <TutorDialogueBox
                speaker="HANA // GUIDE"
                chapterTag="EMPTY SCHEDULE"
                variant="study"
                message={
                  selectedDateKey
                    ? 'Tidak ada sesi terdaftar pada tanggal yang dipilih. Klik label filter tanggal untuk menampilkan satu bulan penuh.'
                    : `Belum ada jadwal sesi yang terdaftar pada bulan ${monthLabel}. Buka Katalog Sesi untuk memilih kelas yang tersedia.`
                }
                actionLabel="Buka Katalog Sesi"
                onAction={() => navigate('/sessions')}
              />
            </div>
          ) : (
            <div className="divide-y divide-[#D8CEB8]">
              {groupedByDate.map((group) => {
                const isTodayGroup = group.key === todayKey;
                const dayShort = group.dateObj
                  ? group.dateObj.toLocaleDateString('en-US', { weekday: 'short' })
                  : 'TBD';
                const dayNum = group.dateObj ? group.dateObj.getDate() : '—';

                return (
                  <div key={group.key} className="flex flex-col sm:flex-row">
                    {/* Kolom Tanggal Kiri */}
                    <div className="sm:w-20 shrink-0 px-4 py-4 flex sm:flex-col items-center sm:items-center gap-2 sm:gap-0.5 bg-[#FAF7F2]/60 border-b sm:border-b-0 sm:border-r border-[#E6DEC8]">
                      <span className="text-xs font-medium text-[#57534E]">{dayShort}</span>
                      <span
                        className={`text-2xl font-semibold leading-none mt-0.5 ${
                          isTodayGroup
                            ? 'w-9 h-9 rounded-full bg-[#2E6F65] text-white flex items-center justify-center text-lg'
                            : 'text-[#25252B]'
                        }`}
                      >
                        {dayNum}
                      </span>
                    </div>

                    {/* Daftar Baris Sesi pada Tanggal Tersebut */}
                    <div className="flex-1 divide-y divide-dashed divide-[#D8CEB8]">
                      {group.items.map((reg) => {
                        const badgeStyle =
                          STATUS_BADGE[reg.status] ||
                          'bg-[#F3EDE2] border-[#D8CEB8] text-[#25252B]';
                        const isPast = reg.session_date
                          ? new Date(reg.session_date) <= new Date()
                          : false;
                        const canCancel =
                          reg.status === 'Confirmed' || reg.status === 'Waiting List';
                        const hasFeedback = Boolean(reg.feedback_id || reg.rating);
                        const isAttended =
                          reg.attendance_status === 'Present' ||
                          reg.attendance_status === 'Hadir';
                        const canReview =
                          reg.status === 'Confirmed' && !hasFeedback && (isAttended || isPast);
                        const isReviewOpen = activeReviewId === reg.regis_id;

                        return (
                          <div key={reg.regis_id} className="p-4 sm:px-5 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="type-meta font-semibold text-[#25252B]">
                                    {reg.subject_name || reg.session_id}
                                  </span>
                                  <span className="type-meta text-[#57534E]">
                                    // {reg.regis_id}
                                  </span>
                                  {reg.attendance_status && (
                                    <span className="type-meta px-1.5 py-0.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-[#25252B]">
                                      Presensi: {reg.attendance_status}
                                    </span>
                                  )}
                                </div>

                                <p className="text-sm font-semibold text-[#25252B]">
                                  {reg.topic_title || `Sesi ${reg.session_id}`}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                                  {reg.session_date && (
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-[#D96B27]" />
                                      {new Date(reg.session_date).toLocaleTimeString('id-ID', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}{' '}
                                      WIB
                                    </span>
                                  )}
                                  {reg.room_name && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 text-[#2E6F65]" />
                                      {reg.room_name}
                                    </span>
                                  )}
                                  {(reg.tutor_name || reg.tutor) && (
                                    <span className="inline-flex items-center gap-1">
                                      <UserCheck className="w-3.5 h-3.5 text-[#D96B27]" />
                                      {reg.tutor_name || reg.tutor}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Badge Status + Aksi Ringkas */}
                              <div className="flex flex-wrap sm:flex-col sm:items-end gap-2 shrink-0">
                                <span
                                  className={`px-2.5 py-0.5 rounded-xs border type-meta ${badgeStyle}`}
                                >
                                  {reg.status}
                                </span>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/sessions/${reg.session_id}`)}
                                    className="px-2.5 py-1 rounded-xs bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[11px] font-semibold text-[#25252B] cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <span>Detail</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                  </button>

                                  {canReview && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        isReviewOpen
                                          ? setActiveReviewId('')
                                          : openReviewForm(reg.regis_id)
                                      }
                                      className="px-2.5 py-1 rounded-xs bg-[#2E6F65] hover:bg-[#23574F] text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                                    >
                                      <MessageSquarePlus className="w-3 h-3" />
                                      <span>{isReviewOpen ? 'Tutup' : 'Ulasan'}</span>
                                    </button>
                                  )}

                                  {canCancel && (
                                    <button
                                      type="button"
                                      disabled={cancellingId === reg.regis_id}
                                      onClick={() => setCancelTarget(reg)}
                                      className="px-2.5 py-1 rounded-xs bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                                    >
                                      <XCircle className="w-3 h-3" />
                                      <span>
                                        {cancellingId === reg.regis_id ? '...' : 'Batal'}
                                      </span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Ulasan yang sudah dikirim */}
                            {hasFeedback && (
                              <div className="pt-2 border-t border-dashed border-[#E6DEC8] flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] font-semibold text-[#D96B27]">
                                  <Star className="w-3 h-3 fill-[#D96B27]" />
                                  {reg.rating}/5
                                </span>
                                {reg.comments && <span className="italic">"{reg.comments}"</span>}
                              </div>
                            )}

                            {/* Form Inline Rating & Ulasan */}
                            {isReviewOpen && (
                              <form
                                onSubmit={(e) => handleSubmitReview(e, reg.regis_id)}
                                className="pt-2.5 border-t border-dashed border-[#D8CEB8] space-y-2.5"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="type-meta text-[#57534E]">RATING:</span>
                                  {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                      key={num}
                                      type="button"
                                      onClick={() => setRating(num)}
                                      className={`px-2 py-0.5 rounded-xs border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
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
                                  placeholder="Tulis komentar atau masukan untuk sesi & tutor..."
                                  className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs text-[#25252B] focus:outline-none focus:border-[#D96B27]"
                                />

                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setActiveReviewId('')}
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
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Kolom Kanan: Mini Kalender Bulanan */}
        <aside className="lg:col-span-3 bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-4 stationery-shadow space-y-3">
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAY_HEADERS.map((label, idx) => (
              <span key={`${label}-${idx}`} className="type-meta text-[#57534E] py-1">
                {label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {calendarCells.map((cell) => {
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedDateKey;
              const statuses = dotsByDate[cell.key];

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    if (!cell.inCurrentMonth) {
                      setViewYear(cell.date.getFullYear());
                      setViewMonth(cell.date.getMonth());
                    }
                    setSelectedDateKey((prev) => (prev === cell.key ? '' : cell.key));
                  }}
                  className="flex flex-col items-center justify-start py-1 cursor-pointer group"
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#D96B27] text-white font-semibold'
                        : isToday
                        ? 'bg-[#2E6F65] text-white font-semibold'
                        : cell.inCurrentMonth
                        ? 'text-[#25252B] group-hover:bg-[#F3EDE2]'
                        : 'text-[#A8A29E]'
                    }`}
                  >
                    {cell.date.getDate()}
                  </span>

                  {/* Titik Indikator Sesi */}
                  <div className="h-1.5 flex items-center justify-center gap-0.5 mt-0.5">
                    {statuses?.has('Confirmed') && (
                      <span className="w-1 h-1 rounded-full bg-[#2E6F65]" />
                    )}
                    {statuses?.has('Waiting List') && (
                      <span className="w-1 h-1 rounded-full bg-[#D96B27]" />
                    )}
                    {statuses?.has('Cancelled') && (
                      <span className="w-1 h-1 rounded-full bg-[#A8A29E]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legenda Titik */}
          <div className="pt-3 border-t border-dashed border-[#D8CEB8] space-y-1.5 type-meta text-[#57534E]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2E6F65]" />
              <span>Confirmed</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#D96B27]" />
              <span>Waiting List</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#A8A29E]" />
              <span>Cancelled</span>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Batalkan pendaftaran?"
        loading={Boolean(cancelTarget && cancellingId === cancelTarget.regis_id)}
        description={
          cancelTarget ? (
            <div className="space-y-1.5">
              <p>
                Sesi yang akan dibatalkan:{' '}
                <strong className="text-[#25252B]">
                  {cancelTarget.topic_title || cancelTarget.session_id}
                </strong>{' '}
                ({cancelTarget.regis_id})
              </p>
              {cancelTarget.session_date && (
                <p className="text-xs text-[#57534E]">
                  Jadwal:{' '}
                  {new Date(cancelTarget.session_date).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
              )}
              {cancelTarget.status === 'Confirmed' && (
                <p className="text-xs text-[#9A3412] pt-1">
                  Karena kursimu berstatus Confirmed, antrian Waiting List terdepan akan otomatis dipromosikan.
                </p>
              )}
            </div>
          ) : null
        }
        onCancel={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
