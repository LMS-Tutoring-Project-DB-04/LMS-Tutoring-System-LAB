import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Star,
  Calendar,
  Clock,
  MapPin,
  Users,
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  FileText,
  Video,
  Link2,
  ArrowUpRight,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import { generateId } from '../utils/idGenerator';
import ConfirmModal from '../components/ConfirmModal';
import TutorDialogueBox from '../components/TutorDialogueBox';

const MATERIAL_TYPES = ['Slide', 'PDF', 'Video', 'Link'];
const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Late'];

function getMaterialIcon(type) {
  if (type === 'Video') return Video;
  if (type === 'Link') return Link2;
  return FileText;
}

function toDatetimeLocalValue(isoString) {
  if (!isoString) {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
  }
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

export default function TutorSessions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [activeTab, setActiveTab] = useState('materials'); // 'materials' | 'attendance'

  const [materials, setMaterials] = useState([]);
  const [participants, setParticipants] = useState([]);

  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingResources, setLoadingResources] = useState(false);
  const [refreshSessionsKey, setRefreshSessionsKey] = useState(0);
  const [refreshResourcesKey, setRefreshResourcesKey] = useState(0);

  const [banner, setBanner] = useState({ type: '', text: '' });

  // Form Tambah / Edit Materi
  const [editingMaterialId, setEditingMaterialId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState('Slide');
  const [matUrl, setMatUrl] = useState('');
  const [savingMaterial, setSavingMaterial] = useState(false);

  // Modal Konfirmasi Hapus Materi
  const [deleteMaterialTarget, setDeleteMaterialTarget] = useState(null);
  const [deletingMaterial, setDeletingMaterial] = useState(false);

  // Status simpan presensi per regis_id
  const [savingRegisId, setSavingRegisId] = useState('');
  const [attendanceDrafts, setAttendanceDrafts] = useState({});

  // 1. Muat sesi milik tutor & rata-rata rating
  useEffect(() => {
    let isMounted = true;

    async function loadTutorOverview() {
      if (user?.role !== 'tutor' || !user?.user_id) {
        if (isMounted) setLoadingSessions(false);
        return;
      }

      try {
        setLoadingSessions(true);
        const [sesRes, ratingRes] = await Promise.all([
          apiRequest('/sessions'),
          apiRequest(`/tutors/${user.user_id}/rating`).catch(() => ({ data: null })),
        ]);

        if (!isMounted) return;

        const ownSessions = (sesRes.data || [])
          .filter((s) => s.tutor_id === user.user_id)
          .sort((a, b) => new Date(b.session_date) - new Date(a.session_date));

        setSessions(ownSessions);

        const rawRating =
          ratingRes?.data?.avgrating ??
          ratingRes?.data?.rata_rata_rating ??
          ratingRes?.rata_rata_rating ??
          (typeof ratingRes?.data === 'number' || typeof ratingRes?.data === 'string'
            ? ratingRes.data
            : null);
        setAvgRating(rawRating !== null && rawRating !== undefined ? Number(rawRating) : null);

        if (ownSessions.length > 0 && !ownSessions.some((s) => s.session_id === selectedSessionId)) {
          setSelectedSessionId(ownSessions[0].session_id);
        }
      } catch (err) {
        if (isMounted) setBanner({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoadingSessions(false);
      }
    }

    loadTutorOverview();
    return () => {
      isMounted = false;
    };
  }, [user, refreshSessionsKey, selectedSessionId]);

  // 2. Muat materi & peserta untuk sesi yang dipilih
  useEffect(() => {
    let isMounted = true;

    async function loadSessionData() {
      if (!selectedSessionId) {
        setMaterials([]);
        setParticipants([]);
        return;
      }

      try {
        setLoadingResources(true);
        const [matRes, partRes] = await Promise.all([
          apiRequest(`/sessions/${selectedSessionId}/materials`),
          apiRequest(`/sessions/${selectedSessionId}/participants`),
        ]);

        if (!isMounted) return;
        const partRows = partRes.data || [];
        setMaterials(matRes.data || []);
        setParticipants(partRows);

        const drafts = {};
        partRows.forEach((p) => {
          drafts[p.regis_id] = {
            status: p.attendance_status || 'Present',
            check_in_time: toDatetimeLocalValue(p.check_in_time),
          };
        });
        setAttendanceDrafts(drafts);
      } catch (err) {
        if (isMounted) setBanner({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoadingResources(false);
      }
    }

    loadSessionData();
    return () => {
      isMounted = false;
    };
  }, [selectedSessionId, refreshResourcesKey]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.session_id === selectedSessionId) || null,
    [sessions, selectedSessionId]
  );

  const resetMaterialForm = () => {
    setEditingMaterialId('');
    setMatTitle('');
    setMatType('Slide');
    setMatUrl('');
  };

  const handleEditMaterialClick = (mat) => {
    setEditingMaterialId(mat.material_id);
    setMatTitle(mat.title || '');
    setMatType(MATERIAL_TYPES.includes(mat.material_type) ? mat.material_type : 'Link');
    setMatUrl(mat.material_url || '');
    setBanner({ type: '', text: '' });
  };

  const handleSubmitMaterial = async (e) => {
    e.preventDefault();
    if (!selectedSessionId || !matTitle.trim()) return;

    try {
      setSavingMaterial(true);
      setBanner({ type: '', text: '' });

      if (editingMaterialId) {
        const res = await apiRequest(`/materials/${editingMaterialId}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: matTitle.trim(),
            material_type: matType,
            material_url: matUrl.trim() || null,
          }),
        });
        setBanner({ type: 'success', text: res.message || 'Materi berhasil diperbarui.' });
      } else {
        const res = await apiRequest('/materials', {
          method: 'POST',
          body: JSON.stringify({
            material_id: generateId('M'),
            session_id: selectedSessionId,
            title: matTitle.trim(),
            material_type: matType,
            material_url: matUrl.trim() || null,
          }),
        });
        setBanner({ type: 'success', text: res.message || 'Materi baru berhasil ditambahkan.' });
      }

      resetMaterialForm();
      setRefreshResourcesKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleConfirmDeleteMaterial = async () => {
    if (!deleteMaterialTarget) return;

    try {
      setDeletingMaterial(true);
      setBanner({ type: '', text: '' });

      const res = await apiRequest(`/materials/${deleteMaterialTarget.material_id}`, {
        method: 'DELETE',
      });

      setBanner({ type: 'success', text: res.message || 'Materi berhasil dihapus.' });
      if (editingMaterialId === deleteMaterialTarget.material_id) {
        resetMaterialForm();
      }
      setDeleteMaterialTarget(null);
      setRefreshResourcesKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeletingMaterial(false);
    }
  };

  const handleDraftChange = (regisId, field, value) => {
    setAttendanceDrafts((prev) => ({
      ...prev,
      [regisId]: {
        ...(prev[regisId] || { status: 'Present', check_in_time: toDatetimeLocalValue() }),
        [field]: value,
      },
    }));
  };

  const handleSaveAttendance = async (p) => {
    const draft = attendanceDrafts[p.regis_id] || {
      status: 'Present',
      check_in_time: toDatetimeLocalValue(),
    };

    const checkInPayload =
      draft.status === 'Absent' ? null : draft.check_in_time ? new Date(draft.check_in_time).toISOString() : new Date().toISOString();

    try {
      setSavingRegisId(p.regis_id);
      setBanner({ type: '', text: '' });

      if (p.attendance_id) {
        const res = await apiRequest(`/attendance/${p.attendance_id}`, {
          method: 'PUT',
          body: JSON.stringify({
            status: draft.status,
            check_in_time: checkInPayload,
          }),
        });
        setBanner({ type: 'success', text: res.message || `Presensi ${p.full_name} diperbarui.` });
      } else {
        const res = await apiRequest('/attendance', {
          method: 'POST',
          body: JSON.stringify({
            attendance_id: generateId('A'),
            regis_id: p.regis_id,
            status: draft.status,
            check_in_time: checkInPayload,
          }),
        });
        setBanner({ type: 'success', text: res.message || `Presensi ${p.full_name} berhasil dicatat.` });
      }

      setRefreshResourcesKey((k) => k + 1);
      setRefreshSessionsKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setSavingRegisId('');
    }
  };

  if (user?.role !== 'tutor') {
    return (
      <div className="space-y-6">
        <div className="border-b border-[#D8CEB8] pb-5">
          <span className="type-meta text-[#2E6F65]">TUTOR WORKSPACE</span>
          <h1 className="type-section text-[#25252B] mt-1">Jadwal Mengajar Tutor</h1>
        </div>
        <TutorDialogueBox
          speaker="HANA // GUIDE"
          chapterTag="ROLE NOTICE"
          variant="ask"
          message="Halaman ini khusus untuk peran Peer Tutor. Jika akunmu memiliki akses ganda, kembali ke Dashboard lalu klik CHANGE pada kartu Active Role untuk berpindah ke Peer Tutor."
          actionLabel="Kembali ke Dashboard"
          onAction={() => navigate('/dashboard')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Ringkasan Rating Tutor */}
      <div className="border-b border-[#D8CEB8] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="type-meta text-[#2E6F65]">TUTOR WORKSPACE // TEACHING LOG</span>
          <h1 className="type-section text-[#25252B] mt-1">Jadwal Mengajar Saya</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3.5 py-2 rounded-xs bg-[#FFFDF9] border border-[#D8CEB8] inline-flex items-center gap-2">
            <Star className="w-4 h-4 text-[#D96B27] fill-[#D96B27]" />
            <span className="type-meta text-[#57534E]">AVG RATING:</span>
            <span className="text-sm font-semibold text-[#25252B]">
              {avgRating !== null && !Number.isNaN(avgRating) ? avgRating.toFixed(2) : '—'}
            </span>
          </div>
          <span className="px-3 py-2 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65] type-meta">
            {sessions.length} SESI DIAMPU
          </span>
        </div>
      </div>

      {/* Banner Notifikasi */}
      {banner.text && (
        <div
          className={`p-3.5 rounded-xs border text-xs flex items-center gap-2.5 ${
            banner.type === 'success'
              ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {banner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {loadingSessions ? (
        <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-8 text-center stationery-shadow">
          <p className="type-body text-[#57534E]">Memuat jadwal mengajar tutor...</p>
        </div>
      ) : sessions.length === 0 ? (
        <TutorDialogueBox
          speaker="HANA // GUIDE"
          chapterTag="EMPTY SCHEDULE"
          variant="study"
          message="Belum ada sesi tutoring yang ditugaskan ke akun tutor ini."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Kolom Kiri: Daftar Sesi yang Diampu */}
          <aside className="lg:col-span-4 space-y-3">
            {sessions.map((ses) => {
              const isSelected = ses.session_id === selectedSessionId;
              const isPast = new Date(ses.session_date) <= new Date();
              return (
                <button
                  key={ses.session_id}
                  type="button"
                  onClick={() => {
                    setSelectedSessionId(ses.session_id);
                    resetMaterialForm();
                    setBanner({ type: '', text: '' });
                  }}
                  className={`w-full text-left p-4 rounded-xs border border-l-4 transition-colors cursor-pointer stationery-shadow ${
                    isSelected
                      ? 'bg-[#FFFDF9] border-[#25252B] border-l-[#D96B27]'
                      : 'bg-[#FAF7F2] border-[#D8CEB8] border-l-[#2E6F65] hover:bg-[#FFFDF9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="type-meta text-[#2E6F65] truncate">
                      {ses.subject_name}
                    </span>
                    <span className="type-meta text-[#57534E] shrink-0">
                      {isPast ? 'LAMPAU' : 'MENDATANG'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#25252B] mt-1">
                    {ses.topic_title}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#57534E]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#D96B27]" />
                      {new Date(ses.session_date).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#2E6F65]" />
                      {ses.jumlah_pendaftar || 0} peserta
                    </span>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Kolom Kanan: Workspace Materi & Presensi */}
          <div className="lg:col-span-8 space-y-4">
            {activeSession && (
              <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-5 stationery-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="type-meta text-[#2E6F65]">
                    {activeSession.session_id} // {activeSession.subject_name}
                  </span>
                  <h2 className="text-xl font-semibold text-[#25252B]">
                    {activeSession.topic_title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#D96B27]" />
                      {new Date(activeSession.session_date).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}{' '}
                      WIB
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#2E6F65]" />
                      {activeSession.room_name}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/sessions/${activeSession.session_id}`)}
                  className="px-3.5 py-2 rounded-xs bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
                >
                  <span>Lihat Arsip</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Folder Tabs: Materi & Presensi */}
            <div>
              <div className="flex items-end gap-1.5 relative z-10">
                {[
                  { key: 'materials', label: 'Materi Ajar', count: materials.length },
                  { key: 'attendance', label: 'Presensi & Feedback', count: participants.length },
                ].map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-4 py-2.5 rounded-t-xs border border-b-0 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer -mb-px inline-flex items-center gap-2 ${
                        isActive
                          ? 'bg-[#FFFDF9] border-[#D8CEB8] border-t-2 border-t-[#D96B27] text-[#25252B]'
                          : 'bg-[#F3EDE2]/70 border-transparent text-[#57534E] hover:text-[#25252B]'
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

              <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-b-xs rounded-tr-xs p-5 stationery-shadow">
                {activeTab === 'materials' ? (
                  <div className="space-y-5">
                    {/* Form Tambah / Edit Materi */}
                    <form
                      onSubmit={handleSubmitMaterial}
                      className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="type-meta font-semibold text-[#25252B] inline-flex items-center gap-1.5">
                          {editingMaterialId ? (
                            <Pencil className="w-3.5 h-3.5 text-[#D96B27]" />
                          ) : (
                            <Plus className="w-3.5 h-3.5 text-[#2E6F65]" />
                          )}
                          {editingMaterialId
                            ? `EDIT MATERI // ${editingMaterialId}`
                            : 'TAMBAH MATERI BARU'}
                        </span>
                        {editingMaterialId && (
                          <button
                            type="button"
                            onClick={resetMaterialForm}
                            className="type-meta text-[#57534E] hover:text-[#25252B] cursor-pointer"
                          >
                            Batal Edit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="type-meta text-[#57534E] block mb-1">
                            JUDUL MATERI *
                          </label>
                          <input
                            type="text"
                            required
                            value={matTitle}
                            onChange={(e) => setMatTitle(e.target.value)}
                            placeholder="Contoh: Slide Pertemuan 1 - Indexing"
                            className="w-full px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B] focus:outline-none focus:border-[#D96B27]"
                          />
                        </div>

                        <div>
                          <label className="type-meta text-[#57534E] block mb-1">
                            TIPE MATERI *
                          </label>
                          <select
                            value={matType}
                            onChange={(e) => setMatType(e.target.value)}
                            className="w-full px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B] focus:outline-none focus:border-[#D96B27]"
                          >
                            {MATERIAL_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="type-meta text-[#57534E] block mb-1">
                          URL / TAUTAN (OPSIONAL)
                        </label>
                        <input
                          type="url"
                          value={matUrl}
                          onChange={(e) => setMatUrl(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="w-full px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B] focus:outline-none focus:border-[#D96B27]"
                        />
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={savingMaterial}
                          className="px-4 py-2 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {savingMaterial
                            ? 'Menyimpan...'
                            : editingMaterialId
                            ? 'Simpan Perubahan'
                            : 'Tambah Materi'}
                        </button>
                      </div>
                    </form>

                    {/* Daftar Materi Tersimpan */}
                    {loadingResources ? (
                      <p className="type-body text-[#57534E] py-4 text-center">
                        Memuat daftar materi...
                      </p>
                    ) : materials.length === 0 ? (
                      <div className="p-5 rounded-xs border border-dashed border-[#D8CEB8] text-center">
                        <BookOpen className="w-5 h-5 text-[#A8A29E] mx-auto mb-1.5" />
                        <p className="text-xs text-[#57534E]">
                          Belum ada materi ajar untuk sesi ini.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-dashed divide-[#D8CEB8] border border-[#D8CEB8] rounded-xs">
                        {materials.map((mat) => {
                          const Icon = getMaterialIcon(mat.material_type);
                          return (
                            <div
                              key={mat.material_id}
                              className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFDF9]"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="w-8 h-8 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#D96B27] flex items-center justify-center shrink-0">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#25252B] wrap-break-word">
                                    {mat.title}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-2 mt-0.5 type-meta text-[#57534E]">
                                    <span>{mat.material_type}</span>
                                    {mat.material_url && (
                                      <a
                                        href={mat.material_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-[#2E6F65] hover:underline inline-flex items-center gap-1"
                                      >
                                        Buka Tautan
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditMaterialClick(mat)}
                                  className="px-2.5 py-1 rounded-xs bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[11px] font-semibold text-[#25252B] inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteMaterialTarget(mat)}
                                  className="px-2.5 py-1 rounded-xs bg-white hover:bg-rose-50 border border-rose-300 text-[11px] font-semibold text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  Hapus
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Tab Presensi & Feedback Peserta */
                  <div className="space-y-3">
                    {loadingResources ? (
                      <p className="type-body text-[#57534E] py-4 text-center">
                        Memuat daftar peserta...
                      </p>
                    ) : participants.length === 0 ? (
                      <div className="p-5 rounded-xs border border-dashed border-[#D8CEB8] text-center">
                        <p className="text-xs text-[#57534E]">
                          Belum ada mahasiswa yang terdaftar pada sesi ini.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto border border-[#D8CEB8] rounded-xs">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-[#F3EDE2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                              <th className="py-2.5 px-3">Mahasiswa</th>
                              <th className="py-2.5 px-3">Regis</th>
                              <th className="py-2.5 px-3">Presensi & Check-in</th>
                              <th className="py-2.5 px-3">Feedback</th>
                              <th className="py-2.5 px-3 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E6DEC8] text-xs">
                            {participants.map((p) => {
                              const isConfirmed = p.regis_status === 'Confirmed';
                              const draft = attendanceDrafts[p.regis_id] || {
                                status: p.attendance_status || 'Present',
                                check_in_time: toDatetimeLocalValue(p.check_in_time),
                              };

                              return (
                                <tr key={p.regis_id} className="hover:bg-[#FAF7F2]">
                                  <td className="py-3 px-3">
                                    <p className="font-semibold text-[#25252B]">{p.full_name}</p>
                                    <span className="type-meta text-[#57534E]">
                                      {p.student_id}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3">
                                    <span
                                      className={`type-meta px-2 py-0.5 rounded-xs border ${
                                        isConfirmed
                                          ? 'bg-[#E6F2F0] border-[#B8D8D2] text-[#2E6F65]'
                                          : 'bg-[#FDECE2] border-[#E8C5B0] text-[#9A3412]'
                                      }`}
                                    >
                                      {p.regis_status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3">
                                    {isConfirmed ? (
                                      <div className="flex flex-col sm:flex-row gap-1.5">
                                        <select
                                          value={draft.status}
                                          onChange={(e) =>
                                            handleDraftChange(p.regis_id, 'status', e.target.value)
                                          }
                                          className="px-2 py-1 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B]"
                                        >
                                          {ATTENDANCE_STATUSES.map((st) => (
                                            <option key={st} value={st}>
                                              {st}
                                            </option>
                                          ))}
                                        </select>
                                        <input
                                          type="datetime-local"
                                          disabled={draft.status === 'Absent'}
                                          value={draft.check_in_time}
                                          onChange={(e) =>
                                            handleDraftChange(
                                              p.regis_id,
                                              'check_in_time',
                                              e.target.value
                                            )
                                          }
                                          className="px-2 py-1 rounded-xs bg-white border border-[#D8CEB8] text-xs text-[#25252B] disabled:opacity-40"
                                        />
                                      </div>
                                    ) : (
                                      <span className="text-[#A8A29E] italic">
                                        Terkunci (Waiting List)
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 `max-w-45">
                                    {p.rating ? (
                                      <div className="space-y-0.5">
                                        <span className="inline-flex items-center gap-1 font-semibold text-[#D96B27]">
                                          <Star className="w-3 h-3 fill-[#D96B27]" />
                                          {p.rating}/5
                                        </span>
                                        {p.comments && (
                                          <p className="text-[11px] text-[#57534E] line-clamp-2 italic">
                                            "{p.comments}"
                                          </p>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[#A8A29E]">—</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 text-right">
                                    {isConfirmed && (
                                      <button
                                        type="button"
                                        disabled={savingRegisId === p.regis_id}
                                        onClick={() => handleSaveAttendance(p)}
                                        className="px-3 py-1.5 rounded-xs bg-[#2E6F65] hover:bg-[#23574F] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-60"
                                      >
                                        {savingRegisId === p.regis_id
                                          ? '...'
                                          : p.attendance_id
                                          ? 'Update'
                                          : 'Simpan'}
                                      </button>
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
          </div>
        </div>
      )}

      {/* Pop-up Konfirmasi Hapus Materi */}
      <ConfirmModal
        isOpen={Boolean(deleteMaterialTarget)}
        title="Hapus materi ajar?"
        confirmLabel="Hapus"
        loading={deletingMaterial}
        description={
          deleteMaterialTarget ? (
            <p>
              Materi{' '}
              <strong className="text-[#25252B]">{deleteMaterialTarget.title}</strong> (
              {deleteMaterialTarget.material_type}) akan dihapus permanen dari sesi ini.
            </p>
          ) : null
        }
        onCancel={() => setDeleteMaterialTarget(null)}
        onConfirm={handleConfirmDeleteMaterial}
      />
    </div>
  );
}
