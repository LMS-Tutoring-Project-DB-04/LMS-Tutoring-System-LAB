import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { generateId } from '../utils/idGenerator';
import ConfirmModal from '../components/ConfirmModal';

function toDatetimeLocal(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

const EMPTY_FORM = {
  tutor_id: '',
  manager_id: '',
  subject_id: '',
  room_id: '',
  topic_title: '',
  session_date: '',
  max_capacity: 30,
};

export default function AdminSessions() {
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [managers, setManagers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadAll() {
      try {
        setLoading(true);
        const [sesRes, tutRes, mgRes, subRes, roomRes] = await Promise.all([
          apiRequest('/sessions'),
          apiRequest('/tutors'),
          apiRequest('/managers').catch(() => ({ data: [] })),
          apiRequest('/subjects'),
          apiRequest('/rooms'),
        ]);
        if (!isMounted) return;
        setSessions(sesRes.data || []);
        setTutors(tutRes.data || []);
        setManagers(mgRes.data || []);
        setSubjects(subRes.data || []);
        setRooms(roomRes.data || []);
      } catch (err) {
        if (isMounted) setBanner({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadAll();
    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const selectedRoom = rooms.find((r) => r.room_id === form.room_id);

  const resetForm = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const handleEdit = (ses) => {
    setEditingId(ses.session_id);
    setForm({
      tutor_id: ses.tutor_id || '',
      manager_id: ses.manager_id || '',
      subject_id: ses.subject_id || '',
      room_id: ses.room_id || '',
      topic_title: ses.topic_title || '',
      session_date: toDatetimeLocal(ses.session_date),
      max_capacity: ses.max_capacity || 30,
    });
    setBanner({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.manager_id && !form.tutor_id) {
      setBanner({
        type: 'error',
        text: 'Pilih Tutor utama terlebih dahulu sebelum memilih Dosen Pendamping.',
      });
      return;
    }

    try {
      setSaving(true);
      setBanner({ type: '', text: '' });

      const payload = {
        tutor_id: form.tutor_id,
        manager_id: form.manager_id || null,
        subject_id: form.subject_id,
        room_id: form.room_id || null,
        topic_title: form.topic_title.trim(),
        session_date: new Date(form.session_date).toISOString(),
        max_capacity: Number(form.max_capacity),
      };

      if (editingId) {
        const res = await apiRequest(`/sessions/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setBanner({ type: 'success', text: res.message || 'Jadwal sesi berhasil diperbarui.' });
      } else {
        const res = await apiRequest('/sessions', {
          method: 'POST',
          body: JSON.stringify({
            session_id: generateId('SE'),
            ...payload,
          }),
        });
        setBanner({ type: 'success', text: res.message || 'Sesi tutoring baru berhasil dibuat.' });
      }

      resetForm();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await apiRequest(`/sessions/${deleteTarget.session_id}`, {
        method: 'DELETE',
      });
      setBanner({ type: 'success', text: res.message || 'Sesi berhasil dihapus.' });
      if (editingId === deleteTarget.session_id) resetForm();
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#D8CEB8] pb-5">
        <span className="type-meta text-[#2E6F65]">ADMIN / MANAGER // SCHEDULING</span>
        <h1 className="type-section text-[#25252B] mt-1">Manajemen Jadwal Sesi Tutoring</h1>
      </div>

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

      {/* Form Tambah / Edit Sesi */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-5 stationery-shadow space-y-4"
      >
        <div className="flex items-center justify-between border-b border-dashed border-[#D8CEB8] pb-3">
          <span className="type-meta font-semibold text-[#25252B] inline-flex items-center gap-1.5">
            {editingId ? <Pencil className="w-3.5 h-3.5 text-[#D96B27]" /> : <Plus className="w-3.5 h-3.5 text-[#2E6F65]" />}
            {editingId ? `EDIT SESI // ${editingId}` : 'BUAT & ASSIGN SESI BARU'}
          </span>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="type-meta text-[#57534E] hover:text-[#25252B] cursor-pointer"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="type-meta text-[#57534E] block mb-1">TOPIK SESI *</label>
            <input
              type="text"
              required
              value={form.topic_title}
              onChange={(e) => setForm({ ...form, topic_title: e.target.value })}
              placeholder="Contoh: Persiapan UAS Normalisasi & Indexing"
              className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
            />
          </div>

          <div>
            <label className="type-meta text-[#57534E] block mb-1">TANGGAL & JAM *</label>
            <input
              type="datetime-local"
              required
              value={form.session_date}
              onChange={(e) => setForm({ ...form, session_date: e.target.value })}
              className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
            />
          </div>

          <div>
            <label className="type-meta text-[#57534E] block mb-1">ASSIGN TUTOR *</label>
            <select
              required
              value={form.tutor_id}
              onChange={(e) => setForm({ ...form, tutor_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
            >
              <option value="">-- Pilih Tutor --</option>
              {tutors.map((t) => (
                <option key={t.tutor_id} value={t.tutor_id}>
                  {t.tutor_id} - {t.full_name} ({t.expertise})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="type-meta text-[#57534E] block mb-1">
              DOSEN PENDAMPING (OPSIONAL)
            </label>
            <select
              value={form.manager_id}
              onChange={(e) => setForm({ ...form, manager_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
            >
              <option value="">-- Tanpa Dosen Pendamping --</option>
              {managers.map((mg) => (
                <option key={mg.manager_id} value={mg.manager_id}>
                  {mg.manager_id} - {mg.full_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="type-meta text-[#57534E] block mb-1">MATA KULIAH *</label>
            <select
              required
              value={form.subject_id}
              onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
            >
              <option value="">-- Pilih Mata Kuliah --</option>
              {subjects.map((s) => (
                <option key={s.subject_id} value={s.subject_id}>
                  {s.subject_name} {s.major_name ? `(${s.major_name})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="type-meta text-[#57534E] block mb-1">RUANGAN</label>
              <select
                value={form.room_id}
                onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
              >
                <option value="">Online / TBD</option>
                {rooms.map((r) => (
                  <option key={r.room_id} value={r.room_id}>
                    {r.room_name} (cap {r.capacity})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="type-meta text-[#57534E] block mb-1">
                KUOTA * {selectedRoom ? `(maks ${selectedRoom.capacity})` : ''}
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.max_capacity}
                onChange={(e) => setForm({ ...form, max_capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Buat Jadwal Sesi'}
          </button>
        </div>
      </form>

      {/* Tabel Daftar Sesi */}
      <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs stationery-shadow overflow-x-auto">
        {loading ? (
          <p className="type-body text-[#57534E] p-6 text-center">Memuat jadwal sesi...</p>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F3EDE2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                <th className="py-3 px-4">Sesi & Mata Kuliah</th>
                <th className="py-3 px-4">Tutor</th>
                <th className="py-3 px-4">Jadwal & Ruang</th>
                <th className="py-3 px-4">Peserta / Kuota</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DEC8] text-xs">
              {sessions.map((ses) => (
                <tr key={ses.session_id} className="hover:bg-[#FAF7F2]">
                  <td className="py-3 px-4">
                    <span className="type-meta text-[#2E6F65] block">
                      {ses.session_id} // {ses.subject_name}
                    </span>
                    <p className="font-semibold text-[#25252B] text-sm">{ses.topic_title}</p>
                  </td>
                  <td className="py-3 px-4 text-[#25252B]">
                    <p className="font-medium">{ses.tutor_name || ses.tutor}</p>
                    {ses.manager_name && (
                      <span className="type-meta text-[#57534E] block mt-0.5">
                        Pendamping: {ses.manager_name}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[#57534E] space-y-0.5">
                    <p className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#D96B27]" />
                      {new Date(ses.session_date).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#2E6F65]" />
                      {ses.room_name || 'Online / TBD'}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#25252B]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Users className="w-3.5 h-3.5 text-[#2E6F65]" />
                      {ses.jumlah_pendaftar || 0} / {ses.kuota_efektif || ses.max_capacity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => navigate(`/sessions/${ses.session_id}`)}
                      className="px-2 py-1 rounded-xs bg-white hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[#25252B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ArrowUpRight className="w-3 h-3" />
                      Arsip
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(ses)}
                      className="px-2 py-1 rounded-xs bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#D8CEB8] text-[#25252B] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ses)}
                      className="px-2 py-1 rounded-xs bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus jadwal sesi?"
        confirmLabel="Hapus"
        loading={deleting}
        description={
          deleteTarget ? (
            <p>
              Sesi <strong className="text-[#25252B]">{deleteTarget.topic_title}</strong> (
              {deleteTarget.session_id}) beserta materi dan pendaftaran turunannya akan dihapus
              permanen.
            </p>
          ) : null
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
