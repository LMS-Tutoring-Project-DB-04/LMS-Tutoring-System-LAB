import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  UserCheck,
  Users,
  FileText,
  Video,
  Link2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Star,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import { generateId } from '../utils/idGenerator';
import ConfirmModal from '../components/ConfirmModal';
import TutorDialogueBox from '../components/TutorDialogueBox';

const MATERIAL_TYPES = ['Slide', 'PDF', 'Video', 'Link'];

function getMaterialIcon(type) {
  if (type === 'Video') return Video;
  if (type === 'Link') return Link2;
  return FileText;
}

const REGIS_BADGE = {
  Confirmed: 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]',
  'Waiting List': 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]',
};

export default function SessionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isStudent = user?.role === 'student';
  const isTutor = user?.role === 'tutor';

  const [allSessions, setAllSessions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [regStatusBySessionId, setRegStatusBySessionId] = useState({});

  const [mainTab, setMainTab] = useState('session'); // 'session' | 'attendance'
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Form Materi khusus Tutor pemilik sesi
  const [showMatForm, setShowMatForm] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState('Slide');
  const [matUrl, setMatUrl] = useState('');
  const [savingMaterial, setSavingMaterial] = useState(false);

  // Modal Konfirmasi Hapus Materi
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingMaterial, setDeletingMaterial] = useState(false);

  // 1. Ambil daftar sesi sesuai scope role
  useEffect(() => {
    let isMounted = true;

    async function loadAllSessions() {
      try {
        let sessionUrl = '/sessions';
        if (isStudent && user?.major_id) {
          sessionUrl = `/sessions?major_id=${encodeURIComponent(user.major_id)}`;
        } else if (isTutor && user?.user_id) {
          sessionUrl = `/sessions?tutor_id=${encodeURIComponent(user.user_id)}`;
        }

        const res = await apiRequest(sessionUrl);
        const statusMap = {};

        if (isStudent && user?.user_id) {
          const regRes = await apiRequest(`/students/${user.user_id}/registrations`);
          (regRes.data || []).forEach((r) => {
            const st = r.regis_status ?? r.status;
            if (st !== 'Cancelled') {
              statusMap[r.session_id] = st;
            }
          });
        }

        if (!isMounted) return;
        setAllSessions(res.data || []);
        setRegStatusBySessionId(statusMap);
      } catch (err) {
        if (isMounted) setFeedback({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoadingSessions(false);
      }
    }

    loadAllSessions();
    return () => {
      isMounted = false;
    };
  }, [user, isStudent, isTutor, refreshKey]);

  // 2. Ambil materi & peserta sesi aktif
  useEffect(() => {
    let isMounted = true;

    async function loadSessionResources() {
      if (!id) return;
      try {
        setLoadingDetail(true);
        const [matRes, partRes] = await Promise.all([
          apiRequest(`/sessions/${id}/materials`),
          apiRequest(`/sessions/${id}/participants`),
        ]);

        if (!isMounted) return;
        setMaterials(matRes.data || []);
        setParticipants(partRes.data || []);
      } catch (err) {
        if (isMounted) setFeedback({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoadingDetail(false);
      }
    }

    loadSessionResources();
    return () => {
      isMounted = false;
    };
  }, [id, refreshKey]);

  const activeSession = useMemo(
    () => allSessions.find((s) => s.session_id === id) || null,
    [allSessions, id]
  );

  const canManageMaterials =
    isTutor && activeSession && activeSession.tutor_id === user?.user_id;

  const siblingSessions = useMemo(() => {
    if (!activeSession) return [];
    const subjectKey = activeSession.subject_id || activeSession.subject_name;
    return allSessions
      .filter((s) => (s.subject_id || s.subject_name) === subjectKey)
      .sort((a, b) => new Date(a.session_date) - new Date(b.session_date));
  }, [allSessions, activeSession]);

  const resetMatForm = () => {
    setShowMatForm(false);
    setEditingMaterialId('');
    setMatTitle('');
    setMatType('Slide');
    setMatUrl('');
  };

  const handleSelectSession = (sessionId) => {
    if (sessionId === id) return;
    resetMatForm();
    setFeedback({ type: '', text: '' });
    navigate(`/sessions/${sessionId}`);
  };

  const handleRegister = async () => {
    if (!isStudent || !activeSession) return;

    try {
      setRegistering(true);
      setFeedback({ type: '', text: '' });

      const res = await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify({
          regis_id: generateId('R'),
          student_id: user.user_id,
          session_id: activeSession.session_id,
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
      setRegistering(false);
    }
  };

  const handleEditMaterial = (mat) => {
    setEditingMaterialId(mat.material_id);
    setMatTitle(mat.title || '');
    setMatType(MATERIAL_TYPES.includes(mat.material_type) ? mat.material_type : 'Link');
    setMatUrl(mat.material_url || '');
    setShowMatForm(true);
    setFeedback({ type: '', text: '' });
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    if (!activeSession || !matTitle.trim()) return;

    try {
      setSavingMaterial(true);
      setFeedback({ type: '', text: '' });

      if (editingMaterialId) {
        const res = await apiRequest(`/materials/${editingMaterialId}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: matTitle.trim(),
            material_type: matType,
            material_url: matUrl.trim() || null,
          }),
        });
        setFeedback({ type: 'success', text: res.message || 'Materi berhasil diperbarui.' });
      } else {
        const res = await apiRequest('/materials', {
          method: 'POST',
          body: JSON.stringify({
            material_id: generateId('M'),
            session_id: activeSession.session_id,
            title: matTitle.trim(),
            material_type: matType,
            material_url: matUrl.trim() || null,
          }),
        });
        setFeedback({ type: 'success', text: res.message || 'Materi baru berhasil ditambahkan.' });
      }

      resetMatForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingMaterial(true);
      setFeedback({ type: '', text: '' });

      const res = await apiRequest(`/materials/${deleteTarget.material_id}`, {
        method: 'DELETE',
      });
      setFeedback({ type: 'success', text: res.message || 'Materi berhasil dihapus.' });
      if (editingMaterialId === deleteTarget.material_id) {
        resetMatForm();
      }
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setDeletingMaterial(false);
    }
  };

  if (loadingSessions) {
    return (
      <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-8 text-center stationery-shadow">
        <p className="type-body text-[#57534E]">Membuka berkas arsip mata kuliah...</p>
      </div>
    );
  }

  if (!activeSession) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigate('/sessions')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xs bg-[#FFFDF9] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Sesi</span>
        </button>

        <TutorDialogueBox
          speaker="HANA // ARCHIVIST"
          chapterTag="ACCESS DENIED / NOT FOUND"
          variant="ask"
          message={`Sesi "${id}" tidak ditemukan atau berada di luar akses peran akunmu.`}
          actionLabel="Buka Daftar Sesi"
          onAction={() => navigate('/sessions')}
        />
      </div>
    );
  }

  const now = new Date();
  const isPast = new Date(activeSession.session_date) <= now;
  const capacity = Number(activeSession.kuota_efektif || activeSession.max_capacity || 0);
  const enrolledCount = Number(activeSession.jumlah_confirmed ?? activeSession.jumlah_pendaftar ?? 0);
  const waitlistBadgeCount = Number(activeSession.jumlah_waiting_list || 0);
  const sisaKursi = Math.max(0, capacity - enrolledCount);
  const myRegStatus = regStatusBySessionId[activeSession.session_id] || null;
  const alreadyJoined = Boolean(myRegStatus);

  const confirmedCount = participants.filter((p) => (p.regis_status ?? p.status) === 'Confirmed').length;
  const waitlistCount = participants.filter((p) => (p.regis_status ?? p.status) === 'Waiting List').length;
  const presentCount = participants.filter((p) => p.attendance_status === 'Present').length;

  return (
    <div className="space-y-6">
      <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-5 sm:p-6 stationery-shadow space-y-4">
        <div className="flex flex-wrap items-start gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Kembali"
            className="w-9 h-9 rounded-full bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#D8CEB8] flex items-center justify-center text-[#25252B] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="text-2xl font-semibold text-[#25252B] leading-tight">
              {activeSession.subject_name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 type-meta text-[#57534E]">
              {activeSession.major_name && (
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[#2E6F65]" />
                  {activeSession.major_name}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#D96B27]" />
                {siblingSessions.length} Sesi di Bank Arsip
              </span>
              <span
                className={`px-2 py-0.5 rounded-xs border ${
                  isPast
                    ? 'bg-[#F3EDE2] border-[#D8CEB8] text-[#57534E]'
                    : sisaKursi > 0
                    ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
                    : 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]'
                }`}
              >
                {isPast
                  ? 'SESI LAMPAU'
                  : sisaKursi > 0
                  ? `SISA ${sisaKursi} / ${capacity} KURSI`
                  : 'WAITING LIST'}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3.5 border-t border-dashed border-[#D8CEB8] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#25252B] text-[#FFFDF9] flex items-center justify-center type-meta font-semibold shrink-0">
              {(activeSession.tutor_name || activeSession.tutor || 'T')
                .trim()
                .charAt(0)
                .toUpperCase()}
            </div>
            <div>
              <span className="type-meta text-[#57534E] block">TUTOR PENGAMPU</span>
              <p className="text-sm font-semibold text-[#25252B]">
                {activeSession.tutor_id ? `${activeSession.tutor_id} - ` : ''}
                {activeSession.tutor_name || activeSession.tutor}
              </p>
            </div>
          </div>

          {isStudent && !isPast && (
            <button
              type="button"
              disabled={alreadyJoined || registering}
              onClick={handleRegister}
              className={`px-4 py-2 rounded-xs text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                alreadyJoined
                  ? myRegStatus === 'Waiting List'
                    ? 'bg-[#FDECE2] text-[#9A3412] border border-[#E8C5B0] cursor-default'
                    : 'bg-[#E6F2F0] text-[#2E6F65] border border-[#B8D8D2] cursor-default'
                  : 'bg-[#D96B27] hover:bg-[#BF5819] text-white'
              }`}
            >
              {alreadyJoined
                ? myRegStatus === 'Waiting List'
                  ? 'Dalam Waiting List'
                  : 'Sudah Confirmed'
                : registering
                ? 'Mendaftarkan...'
                : sisaKursi > 0
                ? 'Ambil Kursi Sesi Ini'
                : 'Masuk Waiting List'}
            </button>
          )}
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

      <div>
        <div className="flex items-end gap-1.5 relative z-10">
          {[
            { key: 'session', label: 'Session', count: siblingSessions.length },
            { key: 'attendance', label: 'Attendance', count: participants.length },
          ].map((tab) => {
            const isActive = mainTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMainTab(tab.key)}
                className={`px-5 py-2.5 rounded-t-xs border border-b-0 text-sm font-semibold transition-colors cursor-pointer -mb-px inline-flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#FFFDF9] border-[#D8CEB8] border-t-2 border-t-[#D96B27] text-[#25252B]'
                    : 'bg-[#F3EDE2]/70 border-transparent text-[#57534E] hover:bg-[#FFFDF9]/80 hover:text-[#25252B]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-xs text-[10px] leading-none ${
                    isActive ? 'bg-[#25252B] text-white' : 'bg-[#E6DEC8] text-[#57534E]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-b-xs rounded-tr-xs p-5 sm:p-6 stationery-shadow space-y-5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {siblingSessions.map((ses, idx) => {
              const isSelected = ses.session_id === activeSession.session_id;
              const isUpcoming = new Date(ses.session_date) > now;
              return (
                <button
                  key={ses.session_id}
                  type="button"
                  onClick={() => handleSelectSession(ses.session_id)}
                  className={`relative px-4 py-2 rounded-xs border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-2 ${
                    isSelected
                      ? 'bg-[#D96B27] border-[#D96B27] text-white'
                      : 'bg-[#F3EDE2] border-[#D8CEB8] text-[#25252B] hover:bg-[#FDECE2]'
                  }`}
                >
                  <span>Session {idx + 1}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isSelected ? 'bg-white' : isUpcoming ? 'bg-[#2E6F65]' : 'bg-[#A8A29E]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {mainTab === 'session' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <span className="type-meta text-[#2E6F65]">
                    {activeSession.session_id} //{' '}
                    {new Date(activeSession.session_date).getFullYear()} ARCHIVE
                  </span>
                  <h2 className="text-xl font-semibold text-[#25252B] mt-1">
                    {activeSession.topic_title}
                  </h2>
                </div>

                <div className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] space-y-2">
                  <span className="type-meta text-[#57534E] block">CATATAN SESI</span>
                  <p className="type-body text-[#3A3735]">
                    Sesi pendampingan materi <strong>{activeSession.subject_name}</strong> dengan
                    topik <strong>{activeSession.topic_title}</strong>.
                  </p>
                </div>

                <div className="border-t border-dashed border-[#D8CEB8] pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="type-meta text-[#57534E] block">TANGGAL</span>
                    <p className="mt-1 font-medium text-[#25252B] inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#D96B27]" />
                      {new Date(activeSession.session_date).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <span className="type-meta text-[#57534E] block">WAKTU MULAI</span>
                    <p className="mt-1 font-medium text-[#25252B] inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#2E6F65]" />
                      {new Date(activeSession.session_date).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      WIB
                    </p>
                  </div>
                  <div>
                    <span className="type-meta text-[#57534E] block">RUANGAN / LOKASI</span>
                    <p className="mt-1 font-medium text-[#25252B] inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#2E6F65]" />
                      {activeSession.room_name}
                    </p>
                  </div>
                  <div>
                    <span className="type-meta text-[#57534E] block">KAPASITAS & PENDAFTAR</span>
                    <p className="mt-1 font-medium text-[#25252B] inline-flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#D96B27]" />
                      {enrolledCount} / {capacity} Confirmed
                      {waitlistBadgeCount > 0 ? ` (+${waitlistBadgeCount} Waitlist)` : ''}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#D96B27] text-white rounded-xs p-5 space-y-4 stationery-shadow">
                <div className="border-b border-white/25 pb-3 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold">Materi & Tautan Sesi</h3>
                    <p className="type-meta text-white/80 mt-0.5">
                      {activeSession.session_id} // {materials.length} ITEM
                    </p>
                  </div>

                  {canManageMaterials && (
                    <button
                      type="button"
                      onClick={() => (showMatForm ? resetMatForm() : setShowMatForm(true))}
                      className="px-2.5 py-1.5 rounded-xs bg-white text-[#D96B27] hover:bg-[#FAF7F2] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{showMatForm ? 'Tutup' : 'Tambah'}</span>
                    </button>
                  )}
                </div>

                {canManageMaterials && showMatForm && (
                  <form
                    onSubmit={handleSaveMaterial}
                    className="p-3.5 rounded-xs bg-[#FFFDF9] text-[#25252B] space-y-2.5"
                  >
                    <span className="type-meta text-[#9A3412] block font-semibold">
                      {editingMaterialId ? `EDIT MATERI // ${editingMaterialId}` : 'TAMBAH MATERI BARU'}
                    </span>
                    <input
                      type="text"
                      required
                      value={matTitle}
                      onChange={(e) => setMatTitle(e.target.value)}
                      placeholder="Judul materi / link..."
                      className="w-full px-2.5 py-1.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
                    />
                    <select
                      value={matType}
                      onChange={(e) => setMatType(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
                    >
                      {MATERIAL_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="url"
                      value={matUrl}
                      onChange={(e) => setMatUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={resetMatForm}
                        className="px-2.5 py-1 rounded-xs border border-[#D8CEB8] text-xs text-[#57534E] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingMaterial}
                        className="px-3 py-1 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {savingMaterial ? 'Menyimpan...' : editingMaterialId ? 'Update' : 'Simpan'}
                      </button>
                    </div>
                  </form>
                )}

                {loadingDetail ? (
                  <p className="text-xs text-white/90 py-4">Memuat daftar materi...</p>
                ) : materials.length === 0 ? (
                  <div className="p-4 rounded-xs bg-white/12 border border-dashed border-white/35 text-xs text-white/95 leading-relaxed">
                    Belum ada materi atau tautan yang ditautkan pada sesi ini.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {materials.map((mat) => {
                      const Icon = getMaterialIcon(mat.material_type);
                      return (
                        <div
                          key={mat.material_id}
                          className="p-3 rounded-xs bg-white/12 border border-white/20 space-y-2"
                        >
                          <a
                            href={mat.material_url || '#'}
                            target={mat.material_url ? '_blank' : undefined}
                            rel="noopener noreferrer"
                            className="flex items-start justify-between gap-3 hover:opacity-90"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-xs bg-white text-[#D96B27] flex items-center justify-center shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-white leading-snug wrap-break-word">
                                  {mat.title}
                                </p>
                                <p className="type-meta text-white/80 mt-0.5">
                                  {mat.material_type || 'RESOURCE'}
                                </p>
                              </div>
                            </div>
                            {mat.material_url && (
                              <ExternalLink className="w-4 h-4 text-white/90 shrink-0 mt-1" />
                            )}
                          </a>

                          {canManageMaterials && (
                            <div className="pt-2 border-t border-white/15 flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditMaterial(mat)}
                                className="px-2 py-0.5 rounded-xs bg-white/15 hover:bg-white/25 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(mat)}
                                className="px-2 py-0.5 rounded-xs bg-rose-900/50 hover:bg-rose-900/80 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                Hapus
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] border-l-4 border-l-[#2E6F65]">
                  <span className="type-meta text-[#57534E]">CONFIRMED</span>
                  <p className="text-2xl font-semibold text-[#2E6F65] mt-1">{confirmedCount}</p>
                </div>
                <div className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] border-l-4 border-l-[#D96B27]">
                  <span className="type-meta text-[#57534E]">WAITING LIST</span>
                  <p className="text-2xl font-semibold text-[#D96B27] mt-1">{waitlistCount}</p>
                </div>
                <div className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] border-l-4 border-l-[#25252B]">
                  <span className="type-meta text-[#57534E]">PRESENT</span>
                  <p className="text-2xl font-semibold text-[#25252B] mt-1">{presentCount}</p>
                </div>
              </div>

              {loadingDetail ? (
                <p className="type-body text-[#57534E] py-6 text-center">
                  Memuat daftar peserta...
                </p>
              ) : participants.length === 0 ? (
                <div className="p-6 rounded-xs bg-[#FAF7F2] border border-dashed border-[#D8CEB8] text-center">
                  <p className="text-sm font-semibold text-[#25252B]">
                    Belum Ada Peserta Terdaftar
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[#D8CEB8] rounded-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F3EDE2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                        <th className="py-3 px-4">NIM</th>
                        <th className="py-3 px-4">Nama Mahasiswa</th>
                        <th className="py-3 px-4">Status Pendaftaran</th>
                        <th className="py-3 px-4">Presensi</th>
                        <th className="py-3 px-4">Rating</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E6DEC8] text-sm">
                      {participants.map((p) => {
                        const statusVal = p.regis_status ?? p.status;
                        const badgeClass =
                          REGIS_BADGE[statusVal] ||
                          'bg-[#F3EDE2] border-[#D8CEB8] text-[#25252B]';
                        return (
                          <tr key={p.regis_id || p.student_id} className="hover:bg-[#FAF7F2]">
                            <td className="py-3 px-4 type-meta text-[#57534E]">
                              {p.student_id}
                            </td>
                            <td className="py-3 px-4 font-medium text-[#25252B]">
                              {p.full_name || p.student_name}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`type-meta px-2 py-0.5 rounded-xs border ${badgeClass}`}>
                                {statusVal}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#57534E]">
                              {p.attendance_status || '—'}
                            </td>
                            <td className="py-3 px-4 text-xs text-[#25252B]">
                              {p.rating ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-[#D96B27]">
                                  <Star className="w-3.5 h-3.5 fill-[#D96B27]" />
                                  {p.rating}/5
                                </span>
                              ) : (
                                '—'
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus materi ajar?"
        confirmLabel="Hapus"
        loading={deletingMaterial}
        description={
          deleteTarget ? (
            <p>
              Materi <strong className="text-[#25252B]">{deleteTarget.title}</strong> (
              {deleteTarget.material_type}) akan dihapus permanen dari sesi ini.
            </p>
          ) : null
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
