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
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import { generateId } from '../utils/idGenerator';
import ArchivalFolder from '../components/ArchivalFolder';
import TutorDialogueBox from '../components/TutorDialogueBox';

export default function Sessions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;

    async function loadSessions() {
      try {
        const res = await apiRequest('/sessions');
        let activeSet = new Set();

        if (user?.role === 'student' && user?.user_id) {
          const regRes = await apiRequest(`/registrations/student/${user.user_id}`);
          activeSet = new Set(
            (regRes.data || [])
              .filter((r) => r.status !== 'Cancelled')
              .map((r) => r.session_id)
          );
        }

        if (!isMounted) return;
        setSessions(res.data || []);
        setRegisteredIds(activeSet);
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
  }, [user, refreshKey]);

  const handleRegister = async (sessionId) => {
    if (user?.role !== 'student') return;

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
  const filteredSessions = sessions.filter((ses) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      ses.topic_title?.toLowerCase().includes(q) ||
      ses.subject_name?.toLowerCase().includes(q) ||
      ses.tutor_name?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-7">
      <div className="border-b border-[#D8CEB8] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="type-meta text-[#2E6F65]">CHAPTER 02 // APPOINTMENT LOG</span>
          <h1 className="type-section text-[#25252B] mt-1">
            Katalog & Arsip Sesi Tutoring
          </h1>
        </div>

        {/* Kolom Pencarian Arsip */}
        <div className="relative w-full sm:w-72">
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

      <ArchivalFolder
        tabLabel="SESSION ARCHIVE // V_SESSION_SUMMARY"
        tabCode={`${filteredSessions.length} RECORDS`}
        tone="ivory"
        stacked
      >
        {loading ? (
          <p className="type-body text-[#57534E] py-6 text-center">
            Membuka berkas jadwal sesi...
          </p>
        ) : filteredSessions.length === 0 ? (
          <TutorDialogueBox
            speaker="HANA // ARCHIVIST"
            chapterTag="EMPTY RECORD"
            variant="ask"
            message="Tidak ditemukan sesi yang cocok dengan kata kunci pencarianmu. Coba bersihkan filter untuk melihat seluruh arsip."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSessions.map((ses) => {
              const isPast = new Date(ses.session_date) <= new Date();
              const sisaKursi = Math.max(
                0,
                ses.max_capacity - Number(ses.jumlah_pendaftar || 0)
              );
              const alreadyJoined = registeredIds.has(ses.session_id);

              return (
                <div
                  key={ses.session_id}
                  className="bg-[#FAF7F2] border border-[#D8CEB8] border-l-4 border-l-[#2E6F65] rounded-xs p-4 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="type-meta text-[#2E6F65] truncate">
                        {ses.session_id} // {ses.subject_name}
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
                        <span className="truncate">{ses.tutor_name}</span>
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
                  </div>

                  {/* Aksi Slip */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(`/sessions/${ses.session_id}`)}
                      className="flex-1 py-2 px-3 rounded-xs bg-white hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
                    >
                      <span>Detail & Materi</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    {user?.role === 'student' && !isPast && (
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
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ArchivalFolder>
    </div>
  );
}
