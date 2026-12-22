import { useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2, Star, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '../services/api';
import { generateId } from '../utils/idGenerator';
import ConfirmModal from '../components/ConfirmModal';

const TABS = [
  { key: 'majors', label: 'Jurusan' },
  { key: 'rooms', label: 'Ruangan' },
  { key: 'subjects', label: 'Mata Kuliah' },
  { key: 'tutors', label: 'Tutor' },
  { key: 'advisors', label: 'Dosen Pendamping' },
];

export default function AdminMaster() {
  const [tab, setTab] = useState('tutors');
  const [majors, setMajors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tutors, setTutors] = useState([]);

  const [advisorMajorFilter, setAdvisorMajorFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadMaster() {
      try {
        setLoading(true);
        const [mRes, rRes, sRes, tRes] = await Promise.all([
          apiRequest('/majors'),
          apiRequest('/rooms'),
          apiRequest('/subjects'),
          apiRequest('/tutors'),
        ]);
        if (!isMounted) return;
        setMajors(mRes.data || []);
        setRooms(rRes.data || []);
        setSubjects(sRes.data || []);
        setTutors(tRes.data || []);
      } catch (err) {
        if (isMounted) setBanner({ type: 'error', text: err.message });
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadMaster();
    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const peerTutors = useMemo(
    () => tutors.filter((t) => t.tutor_id.startsWith('T')),
    [tutors]
  );

  const advisors = useMemo(() => {
    const list = tutors.filter((t) => t.tutor_id.startsWith('D'));
    if (!advisorMajorFilter) return list;
    return list.filter((d) => d.major_id === advisorMajorFilter);
  }, [tutors, advisorMajorFilter]);

  const switchTab = (key) => {
    setTab(key);
    setEditingId('');
    setForm({});
    setBanner({ type: '', text: '' });
  };

  const getMajorLabel = (item) => {
    if (item.major_name) return item.major_name;
    if (!item.major_id) return '—';
    return majors.find((m) => m.major_id === item.major_id)?.major_name || item.major_id;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setBanner({ type: '', text: '' });

      if (tab === 'majors') {
        if (editingId) {
          await apiRequest(`/majors/${editingId}`, {
            method: 'PUT',
            body: JSON.stringify({ major_name: form.major_name?.trim() }),
          });
        } else {
          await apiRequest('/majors', {
            method: 'POST',
            body: JSON.stringify({
              major_id: form.major_id?.trim() || generateId('MJ'),
              major_name: form.major_name?.trim(),
            }),
          });
        }
      } else if (tab === 'rooms') {
        const body = {
          room_name: form.room_name?.trim(),
          building: form.building?.trim(),
          capacity: Number(form.capacity),
        };
        if (editingId) {
          await apiRequest(`/rooms/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
        } else {
          await apiRequest('/rooms', {
            method: 'POST',
            body: JSON.stringify({ room_id: generateId('RM'), ...body }),
          });
        }
      } else if (tab === 'subjects') {
        const body = { major_id: form.major_id, subject_name: form.subject_name?.trim() };
        if (editingId) {
          await apiRequest(`/subjects/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
        } else {
          await apiRequest('/subjects', {
            method: 'POST',
            body: JSON.stringify({ subject_id: generateId('SB'), ...body }),
          });
        }
      } else if (tab === 'tutors') {
        const body = {
          manager_id: null,
          major_id: form.major_id || null,
          full_name: form.full_name?.trim(),
          email: form.email?.trim(),
          phone_number: form.phone_number?.trim() || null,
          expertise: form.expertise?.trim(),
        };
        if (editingId) {
          await apiRequest(`/tutors/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
        } else {
          await apiRequest('/tutors', {
            method: 'POST',
            body: JSON.stringify({ tutor_id: generateId('T'), ...body }),
          });
        }
      } else if (tab === 'advisors') {
        const rawId = form.tutor_id?.trim().toUpperCase();
        const advisorId = rawId
          ? rawId.startsWith('D')
            ? rawId
            : `D${rawId}`
          : generateId('D');

        const body = {
          manager_id: null,
          major_id: form.major_id || null,
          full_name: form.full_name?.trim(),
          email: form.email?.trim(),
          phone_number: form.phone_number?.trim() || null,
          expertise: form.expertise?.trim(),
        };
        if (editingId) {
          await apiRequest(`/tutors/${editingId}`, { method: 'PUT', body: JSON.stringify(body) });
        } else {
          await apiRequest('/tutors', {
            method: 'POST',
            body: JSON.stringify({ tutor_id: advisorId, ...body }),
          });
        }
      }

      setBanner({
        type: 'success',
        text: editingId ? 'Data berhasil diperbarui.' : 'Data baru berhasil ditambahkan.',
      });
      setEditingId('');
      setForm({});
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
      await apiRequest(`/${deleteTarget.endpoint}/${deleteTarget.id}`, { method: 'DELETE' });
      setBanner({ type: 'success', text: 'Data berhasil dihapus.' });
      if (editingId === deleteTarget.id) {
        setEditingId('');
        setForm({});
      }
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const currentTabLabel = TABS.find((t) => t.key === tab)?.label || tab;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#D8CEB8] pb-5">
        <span className="type-meta text-[#2E6F65]">ADMIN / MANAGER // MASTER DATA</span>
        <h1 className="type-section text-[#25252B] mt-1">
          Manajemen Data Master, Tutor & Dosen
        </h1>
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

      <div>
        <div className="flex flex-wrap items-end gap-1.5 relative z-10">
          {TABS.map((t) => {
            const isActive = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => switchTab(t.key)}
                className={`px-4 py-2.5 rounded-t-xs border border-b-0 text-xs font-semibold uppercase tracking-wider cursor-pointer -mb-px ${
                  isActive
                    ? 'bg-[#FFFDF9] border-[#D8CEB8] border-t-2 border-t-[#D96B27] text-[#25252B]'
                    : 'bg-[#F3EDE2]/70 border-transparent text-[#57534E] hover:text-[#25252B]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="bg-[#FFFDF9] border border-[#D8CEB8] rounded-b-xs rounded-tr-xs p-5 stationery-shadow space-y-5">
          {/* Form sesuai Tab */}
          <form onSubmit={handleSubmit} className="p-4 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="type-meta font-semibold text-[#25252B]">
                {editingId
                  ? `EDIT DATA // ${editingId}`
                  : `TAMBAH ${currentTabLabel.toUpperCase()} BARU`}
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId('');
                    setForm({});
                  }}
                  className="type-meta text-[#57534E] hover:text-[#25252B] cursor-pointer"
                >
                  Batal Edit
                </button>
              )}
            </div>

            {tab === 'majors' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={form.major_name || ''}
                  onChange={(e) => setForm({ ...form, major_name: e.target.value })}
                  placeholder="Nama Jurusan (mis. Computer Science)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
              </div>
            )}

            {tab === 'rooms' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={form.room_name || ''}
                  onChange={(e) => setForm({ ...form, room_name: e.target.value })}
                  placeholder="Nama Ruangan (mis. Lab A301)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="text"
                  required
                  value={form.building || ''}
                  onChange={(e) => setForm({ ...form, building: e.target.value })}
                  placeholder="Gedung (mis. Main Building)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="number"
                  min={1}
                  required
                  value={form.capacity || ''}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  placeholder="Kapasitas"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
              </div>
            )}

            {tab === 'subjects' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  required
                  value={form.major_id || ''}
                  onChange={(e) => setForm({ ...form, major_id: e.target.value })}
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                >
                  <option value="">-- Pilih Jurusan --</option>
                  {majors.map((m) => (
                    <option key={m.major_id} value={m.major_id}>
                      {m.major_name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={form.subject_name || ''}
                  onChange={(e) => setForm({ ...form, subject_name: e.target.value })}
                  placeholder="Nama Mata Kuliah"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
              </div>
            )}

            {tab === 'tutors' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={form.full_name || ''}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Nama Lengkap Peer Tutor"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="email"
                  required
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email BINUS"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="text"
                  required
                  value={form.expertise || ''}
                  onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                  placeholder="Keahlian (mis. Database & SQL)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="text"
                  value={form.phone_number || ''}
                  onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                  placeholder="No. Telepon (opsional)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
              </div>
            )}

            {tab === 'advisors' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  disabled={Boolean(editingId)}
                  value={form.tutor_id || ''}
                  onChange={(e) => setForm({ ...form, tutor_id: e.target.value })}
                  placeholder="Kode Dosen (opsional, mis. D6747)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs disabled:opacity-60"
                />
                <input
                  type="text"
                  required
                  value={form.full_name || ''}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Nama Lengkap Dosen"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="email"
                  required
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email BINUS"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <select
                  required
                  value={form.major_id || ''}
                  onChange={(e) => setForm({ ...form, major_id: e.target.value })}
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                >
                  <option value="">-- Pilih Jurusan / Ranah --</option>
                  {majors.map((m) => (
                    <option key={m.major_id} value={m.major_id}>
                      {m.major_name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={form.expertise || ''}
                  onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                  placeholder="Keahlian (mis. Database & Systems)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
                <input
                  type="text"
                  value={form.phone_number || ''}
                  onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                  placeholder="No. Telepon (opsional)"
                  className="px-3 py-2 rounded-xs bg-white border border-[#D8CEB8] text-xs"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xs bg-[#25252B] hover:bg-[#D96B27] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah Data'}
              </button>
            </div>
          </form>

          {/* Filter khusus tab Dosen Pendamping */}
          {tab === 'advisors' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="type-meta text-[#57534E]">
                Menampilkan {advisors.length} dosen pendamping
              </span>
              <div className="flex items-center gap-2">
                <label className="type-meta text-[#57534E]">FILTER JURUSAN:</label>
                <select
                  value={advisorMajorFilter}
                  onChange={(e) => setAdvisorMajorFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-xs focus:outline-none focus:border-[#D96B27]"
                >
                  <option value="">Semua Jurusan</option>
                  {majors.map((m) => (
                    <option key={m.major_id} value={m.major_id}>
                      {m.major_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Tabel Data */}
          {loading ? (
            <p className="type-body text-[#57534E] text-center py-6">Memuat data master...</p>
          ) : (
            <div className="overflow-x-auto border border-[#D8CEB8] rounded-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F3EDE2] border-b border-[#D8CEB8] type-meta text-[#57534E]">
                    {tab === 'majors' && (
                      <>
                        <th className="py-2.5 px-4">ID</th>
                        <th className="py-2.5 px-4">Nama Jurusan</th>
                      </>
                    )}
                    {tab === 'rooms' && (
                      <>
                        <th className="py-2.5 px-4">ID</th>
                        <th className="py-2.5 px-4">Ruangan</th>
                        <th className="py-2.5 px-4">Gedung</th>
                        <th className="py-2.5 px-4">Kapasitas</th>
                      </>
                    )}
                    {tab === 'subjects' && (
                      <>
                        <th className="py-2.5 px-4">ID</th>
                        <th className="py-2.5 px-4">Jurusan</th>
                        <th className="py-2.5 px-4">Mata Kuliah</th>
                      </>
                    )}
                    {tab === 'tutors' && (
                      <>
                        <th className="py-2.5 px-4">ID & Nama</th>
                        <th className="py-2.5 px-4">Email</th>
                        <th className="py-2.5 px-4">Keahlian</th>
                        <th className="py-2.5 px-4">Rating</th>
                      </>
                    )}
                    {tab === 'advisors' && (
                      <>
                        <th className="py-2.5 px-4">ID & Nama</th>
                        <th className="py-2.5 px-4">Jurusan / Ranah</th>
                        <th className="py-2.5 px-4">Email</th>
                        <th className="py-2.5 px-4">Keahlian</th>
                      </>
                    )}
                    <th className="py-2.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DEC8]">
                  {tab === 'majors' &&
                    majors.map((m) => (
                      <tr key={m.major_id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-4 type-meta">{m.major_id}</td>
                        <td className="py-2.5 px-4 font-semibold text-[#25252B]">{m.major_name}</td>
                        <td className="py-2.5 px-4 text-right space-x-1.5">
                          <button type="button" onClick={() => { setEditingId(m.major_id); setForm(m); }} className="px-2 py-1 rounded-xs border border-[#D8CEB8] bg-white cursor-pointer"><Pencil className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setDeleteTarget({ endpoint: 'majors', id: m.major_id, label: m.major_name })} className="px-2 py-1 rounded-xs border border-rose-300 text-rose-700 bg-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                        </td>
                      </tr>
                    ))}

                  {tab === 'rooms' &&
                    rooms.map((r) => (
                      <tr key={r.room_id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-4 type-meta">{r.room_id}</td>
                        <td className="py-2.5 px-4 font-semibold text-[#25252B]">{r.room_name}</td>
                        <td className="py-2.5 px-4 text-[#57534E]">{r.building}</td>
                        <td className="py-2.5 px-4 font-medium">{r.capacity}</td>
                        <td className="py-2.5 px-4 text-right space-x-1.5">
                          <button type="button" onClick={() => { setEditingId(r.room_id); setForm(r); }} className="px-2 py-1 rounded-xs border border-[#D8CEB8] bg-white cursor-pointer"><Pencil className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setDeleteTarget({ endpoint: 'rooms', id: r.room_id, label: r.room_name })} className="px-2 py-1 rounded-xs border border-rose-300 text-rose-700 bg-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                        </td>
                      </tr>
                    ))}

                  {tab === 'subjects' &&
                    subjects.map((s) => (
                      <tr key={s.subject_id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-4 type-meta">{s.subject_id}</td>
                        <td className="py-2.5 px-4 text-[#2E6F65]">{s.major_name || s.major_id}</td>
                        <td className="py-2.5 px-4 font-semibold text-[#25252B]">{s.subject_name}</td>
                        <td className="py-2.5 px-4 text-right space-x-1.5">
                          <button type="button" onClick={() => { setEditingId(s.subject_id); setForm(s); }} className="px-2 py-1 rounded-xs border border-[#D8CEB8] bg-white cursor-pointer"><Pencil className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setDeleteTarget({ endpoint: 'subjects', id: s.subject_id, label: s.subject_name })} className="px-2 py-1 rounded-xs border border-rose-300 text-rose-700 bg-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                        </td>
                      </tr>
                    ))}

                  {tab === 'tutors' &&
                    peerTutors.map((t) => (
                      <tr key={t.tutor_id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-4">
                          <span className="type-meta text-[#2E6F65] block">
                            {t.tutor_id} // PEER TUTOR
                          </span>
                          <p className="font-semibold text-[#25252B]">{t.full_name}</p>
                        </td>
                        <td className="py-2.5 px-4 text-[#57534E]">{t.email}</td>
                        <td className="py-2.5 px-4">{t.expertise}</td>
                        <td className="py-2.5 px-4">
                          {t.avg_rating !== null && t.avg_rating !== undefined ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#D96B27]">
                              <Star className="w-3.5 h-3.5 fill-[#D96B27]" />
                              {Number(t.avg_rating).toFixed(2)}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-right space-x-1.5">
                          <button type="button" onClick={() => { setEditingId(t.tutor_id); setForm(t); }} className="px-2 py-1 rounded-xs border border-[#D8CEB8] bg-white cursor-pointer"><Pencil className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setDeleteTarget({ endpoint: 'tutors', id: t.tutor_id, label: t.full_name })} className="px-2 py-1 rounded-xs border border-rose-300 text-rose-700 bg-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                        </td>
                      </tr>
                    ))}

                  {tab === 'advisors' && advisors.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 px-4 text-center text-[#57534E]">
                        Belum ada dosen pendamping pada jurusan yang dipilih.
                      </td>
                    </tr>
                  )}

                  {tab === 'advisors' &&
                    advisors.map((d) => (
                      <tr key={d.tutor_id} className="hover:bg-[#FAF7F2]">
                        <td className="py-2.5 px-4">
                          <span className="type-meta text-[#2E6F65] block">
                            {d.tutor_id} // DOSEN PENDAMPING
                          </span>
                          <p className="font-semibold text-[#25252B]">{d.full_name}</p>
                        </td>
                        <td className="py-2.5 px-4 text-[#2E6F65] font-medium">
                          {getMajorLabel(d)}
                        </td>
                        <td className="py-2.5 px-4 text-[#57534E]">{d.email}</td>
                        <td className="py-2.5 px-4">{d.expertise}</td>
                        <td className="py-2.5 px-4 text-right space-x-1.5">
                          <button type="button" onClick={() => { setEditingId(d.tutor_id); setForm(d); }} className="px-2 py-1 rounded-xs border border-[#D8CEB8] bg-white cursor-pointer"><Pencil className="w-3 h-3" /></button>
                          <button type="button" onClick={() => setDeleteTarget({ endpoint: 'tutors', id: d.tutor_id, label: d.full_name })} className="px-2 py-1 rounded-xs border border-rose-300 text-rose-700 bg-white cursor-pointer"><Trash2 className="w-3 h-3" /></button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus data master?"
        confirmLabel="Hapus"
        loading={deleting}
        description={
          deleteTarget ? (
            <p>
              Data <strong className="text-[#25252B]">{deleteTarget.label}</strong> ({deleteTarget.id}) akan dihapus. Jika masih dipakai oleh tabel lain, database akan menolaknya otomatis.
            </p>
          ) : null
        }
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
