import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  Users,
  ArrowRight,
  ArrowLeftRight,
  AlertCircle,
  Clock,
  MapPin,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import ArchivalFolder from '../components/ArchivalFolder';
import TutorDialogueBox from '../components/TutorDialogueBox';
import RoleSwitchModal from '../components/RoleSwitchModal';

export default function Dashboard() {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();

  const isStudent = user?.role === 'student';
  const isTutor = user?.role === 'tutor';

  const [sessions, setSessions] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadChapterData() {
      try {
        setLoading(true);
        setError('');

        let sessionUrl = '/sessions';
        if (isStudent && user?.major_id) {
          sessionUrl = `/sessions?major_id=${encodeURIComponent(user.major_id)}`;
        } else if (isTutor && user?.user_id) {
          sessionUrl = `/sessions?tutor_id=${encodeURIComponent(user.user_id)}`;
        }

        const sessionsRes = await apiRequest(sessionUrl);
        const allSessions = sessionsRes.data || [];

        let userRegs = [];
        if (isStudent && user?.user_id) {
          const regRes = await apiRequest(`/students/${user.user_id}/registrations`);
          userRegs = regRes.data || [];
        }

        if (!isMounted) return;
        setSessions(allSessions);
        setMyRegistrations(userRegs);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadChapterData();
    return () => {
      isMounted = false;
    };
  }, [user, isStudent, isTutor]);

  const upcomingSessions = sessions.filter((s) => new Date(s.session_date) > new Date());
  const tutorOwnSessions =
    user?.role === 'tutor'
      ? sessions.filter((s) => s.tutor_id === user.user_id)
      : [];

  const confirmedCount = myRegistrations.filter((r) => r.status === 'Confirmed').length;
  const waitlistCount = myRegistrations.filter((r) => r.status === 'Waiting List').length;

  const dialogueMessage = isStudent
    ? `Selamat datang kembali, ${user.full_name}. Saat ini tersedia ${upcomingSessions.length} sesi akademik mendatang${
        user.major_name ? ` khusus jurusan ${user.major_name}` : ''
      } dan kamu memiliki ${confirmedCount} jadwal terkonfirmasi.`
    : user?.role === 'tutor'
    ? `Halo Tutor ${user.full_name}. Kamu mengampu ${tutorOwnSessions.length} sesi dalam arsip jadwal akademik saat ini.`
    : `Halo ${user?.full_name}. Total terdapat ${sessions.length} sesi tutoring terdaftar dalam basis data sistem.`;

  return (
    <div className="space-y-8">
      {/* Header Adegan Chapter Selection */}
      <div className="border-b border-[#D8CEB8] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="type-meta text-[#2E6F65]">CHAPTER 01 // OPERATIONAL OVERVIEW</span>
          <h1 className="type-section text-[#25252B] mt-1">
            Ruang Kendali Akademik
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isStudent && user?.major_id && (
            <span className="px-3 py-1.5 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65] type-meta">
              PRODI // {(user.major_name || user.major_id).toUpperCase()}
            </span>
          )}
          <span className="type-meta text-[#57534E]">
            ACTIVE SESSION // {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
          </span>
        </div>
      </div>

      {/* Kartu Role Aktif + Tombol CHANGE (Ala BINUSMAYA) */}
      <div className="bg-[#25252B] text-[#FFFDF9] rounded-xs p-5 stationery-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-[#D96B27]" />
            <span className="type-meta text-[#D8CEB8]">ACTIVE ROLE</span>
          </div>
          <p className="text-xl font-semibold">
            {user?.role === 'student'
              ? 'Student'
              : user?.role === 'tutor'
              ? 'Peer Tutor'
              : 'Admin / Manager'}
          </p>
          <p className="text-xs text-[#D8CEB8]">
            {user?.major_name ? `${user.major_name} · ` : ''}ID: {user?.user_id}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsRoleModalOpen(true)}
          className="px-4 py-2 rounded-xs bg-[#D96B27] hover:bg-[#BF5819] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 self-start sm:self-center"
        >
          CHANGE
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xs bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Kotak Dialog Kontekstual Visual Novel */}
      <TutorDialogueBox
        speaker="HANA // GUIDE"
        chapterTag="CHAPTER BRIEFING"
        variant={upcomingSessions.length > 0 ? 'welcome' : 'ask'}
        message={loading ? 'Memuat catatan arsip akademik dari database...' : dialogueMessage}
        actionLabel="Buka Katalog Sesi"
        onAction={() => navigate('/sessions')}
      />

      {/* Ringkasan Metrik Nyata dalam Kartu Indeks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#D96B27] rounded-xs p-5 stationery-shadow">
          <span className="type-meta text-[#57534E]">
            {isStudent && user?.major_name
              ? `SESI ${user.major_name.toUpperCase()}`
              : 'TOTAL SESI TERDAFTAR'}
          </span>
          <p className="text-3xl font-semibold text-[#25252B] mt-2">
            {loading ? '—' : sessions.length}
          </p>
          <p className="text-xs text-[#57534E] mt-1">
            {upcomingSessions.length} sesi dijadwalkan mendatang
          </p>
        </div>

        {isStudent ? (
          <>
            <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#2E6F65] rounded-xs p-5 stationery-shadow">
              <span className="type-meta text-[#57534E]">KURSI TERKONFIRMASI</span>
              <p className="text-3xl font-semibold text-[#2E6F65] mt-2">
                {loading ? '—' : confirmedCount}
              </p>
              <p className="text-xs text-[#57534E] mt-1">Status pendaftaran Confirmed</p>
            </div>

            <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#B45309] rounded-xs p-5 stationery-shadow">
              <span className="type-meta text-[#57534E]">ANTRIAN WAITING LIST</span>
              <p className="text-3xl font-semibold text-[#B45309] mt-2">
                {loading ? '—' : waitlistCount}
              </p>
              <p className="text-xs text-[#57534E] mt-1">Otomatis naik saat ada pembatalan</p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#2E6F65] rounded-xs p-5 stationery-shadow">
              <span className="type-meta text-[#57534E]">
                {user?.role === 'tutor' ? 'SESI SAYA AMPU' : 'SESI MENDATANG'}
              </span>
              <p className="text-3xl font-semibold text-[#2E6F65] mt-2">
                {loading
                  ? '—'
                  : user?.role === 'tutor'
                  ? tutorOwnSessions.length
                  : upcomingSessions.length}
              </p>
              <p className="text-xs text-[#57534E] mt-1">Tersinkronisasi dengan database</p>
            </div>

            <div className="bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 border-l-[#25252B] rounded-xs p-5 stationery-shadow">
              <span className="type-meta text-[#57534E]">PERAN AKTIF</span>
              <p className="text-xl font-semibold text-[#25252B] mt-2 uppercase">
                {user?.role}
              </p>
              <p className="text-xs text-[#57534E] mt-1">ID Akun: {user?.user_id}</p>
            </div>
          </>
        )}
      </div>

      {/* Chapter Selection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ArchivalFolder
          tabLabel="CHAPTER 02 // SESSION LOG"
          tabCode="NEXT SCHEDULE"
          tone="mint"
          stacked
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-dashed border-[#D8CEB8]">
            <h2 className="text-lg font-semibold text-[#25252B]">Agenda Kelas Terdekat</h2>
            <BookOpen className="w-4 h-4 text-[#2E6F65]" />
          </div>

          {upcomingSessions.length > 0 ? (
            <div className="space-y-3">
              {upcomingSessions.slice(0, 3).map((ses) => (
                <div
                  key={ses.session_id}
                  className="p-3.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="type-meta text-[#2E6F65] block truncate">
                      {ses.major_name ? `${ses.major_name} // ` : ''}
                      {ses.subject_name}
                    </span>
                    <p className="text-sm font-semibold text-[#25252B] truncate mt-0.5">
                      {ses.topic_title}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-[#57534E] mt-1.5">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#D96B27]" />
                        {new Date(ses.session_date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3" />
                        {ses.room_name}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/sessions/${ses.session_id}`)}
                    className="px-3 py-1.5 rounded-xs bg-white hover:bg-[#25252B] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    Detail
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="type-body text-[#57534E]">
              Belum ada sesi mendatang yang tersedia.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate('/sessions')}
            className="mt-5 w-full py-2.5 rounded-xs bg-[#25252B] hover:bg-[#3A3735] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <span>Lihat Seluruh Katalog Sesi</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </ArchivalFolder>

        <ArchivalFolder
          tabLabel="CHAPTER 03 // PERSONAL RECORD"
          tabCode="QUICK ACCESS"
          tone="peach"
          stacked
        >
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-dashed border-[#D8CEB8]">
            <h2 className="text-lg font-semibold text-[#25252B]">Akses Cepat Peran</h2>
            <Users className="w-4 h-4 text-[#D96B27]" />
          </div>

          <p className="type-body text-[#57534E] mb-5">
            Masuk langsung ke ruang kerja sesuai wewenang akun Anda untuk mengelola pendaftaran,
            materi ajar, atau penjadwalan ruangan.
          </p>

          <div className="space-y-3">
            {isStudent && (
              <button
                type="button"
                onClick={() => navigate('/my-registrations')}
                className="w-full p-4 rounded-xs bg-[#FAF7F2] hover:bg-[#FDECE2]/70 border border-[#D8CEB8] text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div>
                  <span className="type-meta text-[#D96B27]">STUDENT JOURNAL</span>
                  <p className="text-sm font-semibold text-[#25252B] mt-0.5">
                    Jadwal, Status Antrian & Ulasan Sesi
                  </p>
                </div>
                <CalendarCheck className="w-5 h-5 text-[#D96B27]" />
              </button>
            )}

            {user?.role === 'tutor' && (
              <button
                type="button"
                onClick={() => navigate('/tutor/sessions')}
                className="w-full p-4 rounded-xs bg-[#FAF7F2] hover:bg-[#FDECE2]/70 border border-[#D8CEB8] text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div>
                  <span className="type-meta text-[#D96B27]">TUTOR SCHEDULE</span>
                  <p className="text-sm font-semibold text-[#25252B] mt-0.5">
                    Kelola Materi & Presensi Kelas Saya
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#D96B27]" />
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin/sessions')}
                className="w-full p-4 rounded-xs bg-[#FAF7F2] hover:bg-[#FDECE2]/70 border border-[#D8CEB8] text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div>
                  <span className="type-meta text-[#D96B27]">ADMIN CONTROL</span>
                  <p className="text-sm font-semibold text-[#25252B] mt-0.5">
                    Buat & Atur Jadwal Sesi Anti-Bentrok
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#D96B27]" />
              </button>
            )}
          </div>
        </ArchivalFolder>
      </div>

      <RoleSwitchModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        user={user}
        onChooseRole={(targetRole) => switchRole(targetRole)}
      />
    </div>
  );
}
