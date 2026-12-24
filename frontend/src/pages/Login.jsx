import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ArrowRight,
  AlertCircle,
  Mail,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Users,
  Layers,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/useAuth';
import TutorIdCard from '../components/TutorIdCard';
import TutorProfileModal from '../components/TutorProfileModal';
import ChibiSprite from '../components/ChibiSprite';
import HeroBannerBackdrop from '../components/HeroBannerBackdrop';
import HeroHeadline from '../components/HeroHeadline';
import ArchivalFolder from '../components/ArchivalFolder';

const MAJOR_FALLBACK = {
  MJ001: 'Computer Science',
  MJ002: 'Information Systems',
  MJ003: 'Data Science',
  MJ004: 'Business',
};

const INFOGRAPHIC_STEPS = [
  {
    number: '01',
    catalogCode: 'CAT-01 // AUTH',
    variant: 'welcome',
    title: 'Masuk Satu Pintu',
    desc: 'Gunakan email institusi. Sistem otomatis mengenali peran Mahasiswa, Tutor, atau Manager.',
    stripBg: 'bg-[#FDECE2] text-[#9A3412] border-[#E8C5B0]',
  },
  {
    number: '02',
    catalogCode: 'CAT-02 // BOOKING',
    variant: 'study',
    title: 'Pilih Sesi & Materi',
    desc: 'Amankan kursi kelas tambahan atau masuk antrian otomatis serta akses modul ajar.',
    stripBg: 'bg-[#E6F2F0] text-[#2E6F65] border-[#B8D8D2]',
  },
  {
    number: '03',
    catalogCode: 'CAT-03 // RECORD',
    variant: 'ask',
    title: 'Presensi & Ulasan',
    desc: 'Pantau rekam kehadiran terverifikasi dan beri penilaian untuk kualitas mentoring.',
    stripBg: 'bg-[#F9DCE5]/75 text-[#831843] border-[#E5B8C7]',
  },
];

const HERO_HIGHLIGHTS = [
  {
    icon: Users,
    code: 'IDX-A',
    label: 'Akses Peran',
    value: 'Mahasiswa, Tutor & Admin',
    stripColor: 'border-l-[#D96B27]',
    iconStyle: 'text-[#D96B27] bg-[#FDECE2]',
  },
  {
    icon: Layers,
    code: 'IDX-B',
    label: 'Sistem Kuota',
    value: 'Auto-Promosi Waitlist',
    stripColor: 'border-l-[#2E6F65]',
    iconStyle: 'text-[#2E6F65] bg-[#E6F2F0]',
  },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const emailInputRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [publicSessions, setPublicSessions] = useState([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    let isMounted = true;

    async function loadPublicSessions() {
      try {
        const res = await apiRequest('/sessions');
        if (!isMounted) return;
        const upcoming = (res.data || [])
          .filter((s) => new Date(s.session_date) > new Date())
          .slice(0, 4);
        setPublicSessions(upcoming);
      } catch {
        // Preview jadwal bersifat opsional jika backend belum aktif
      }
    }

    loadPublicSessions();
    return () => {
      isMounted = false;
    };
  }, []);

  const focusLoginForm = () => {
    const el = document.getElementById('signin-box');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 300);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Masukkan alamat email institusi dan password Anda.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const res = await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({
          email: normalizedEmail,
          password,
        }),
      });

      if (!res?.data) {
        setError('Respons login tidak valid. Silakan coba lagi.');
        return;
      }

      const majorId = res.data.major_id || null;
      const majorName =
        res.data.major_name || (majorId ? MAJOR_FALLBACK[majorId] || majorId : null);

      login({
        ...res.data,
        major_id: majorId,
        major_name: majorName,
      });

      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#25252B] flex flex-col">
      {/* Top Navbar dengan Document-Index Tabs */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#D8CEB8]">
        <div className="max-w-6xl mx-auto px-6 h-15 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xs bg-[#25252B] text-[#FFFDF9] border border-[#25252B] flex items-center justify-center type-meta font-semibold">
              PT
            </div>
            <div className="leading-none">
              <span className="font-semibold text-base tracking-tight text-[#25252B] block">
                PeerTutoring
              </span>
              <span className="type-meta text-[#57534E]">
                ARCHIVE // VOL.26
              </span>
            </div>
          </a>

          {/* Compact Document-Index Tabs */}
          <nav className="hidden md:flex items-end self-end gap-1.5">
            <a
              href="#home"
              className="px-3.5 py-2 rounded-t-xs bg-[#FFFDF9] border border-b-0 border-[#D8CEB8] -mb-px type-meta font-semibold text-[#25252B]"
            >
              01. Profile
            </a>
            <a
              href="#portal-grid"
              className="px-3.5 py-2 rounded-t-xs bg-[#F3EDE2]/70 hover:bg-[#FFFDF9] border border-b-0 border-transparent hover:border-[#D8CEB8] -mb-px type-meta text-[#57534E] hover:text-[#25252B] transition-colors"
            >
              02. Tutoring Sessions
            </a>
            <a
              href="#portal-grid"
              className="px-3.5 py-2 rounded-t-xs bg-[#F3EDE2]/70 hover:bg-[#FFFDF9] border border-b-0 border-transparent hover:border-[#D8CEB8] -mb-px type-meta text-[#57534E] hover:text-[#25252B] transition-colors"
            >
              03. Resources
            </a>
          </nav>

          <button
            type="button"
            onClick={focusLoginForm}
            className="px-4 py-2 rounded-xs bg-[#D96B27] hover:bg-[#BF5819] text-white border border-[#25252B]/20 text-xs font-semibold tracking-wide transition-colors cursor-pointer stationery-shadow"
          >
            Sign In
          </button>
        </div>
      </header>

      <main id="home" className="max-w-6xl mx-auto px-6 pt-7 pb-16 w-full space-y-10 flex-1">
        {/* HERO ARCHIVAL FOLDER + INTERACTIVE TUTOR ID CARD */}
        <ArchivalFolder
          tabLabel="OVERVIEW // MENTOR DOSSIER"
          tabCode="FOLDER NO. 001 — ACADEMIC ARCHIVE"
          tone="ivory"
          stacked
          bodyClassName="relative bg-linear-to-r from-[#F3EDE2] via-[#FAF7F2] to-[#FDECE2] px-7 py-9 sm:px-12 sm:py-11 overflow-visible"
        >
          <HeroBannerBackdrop />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              {/* Stamp Label */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs bg-[#FFFDF9] border border-[#D8CEB8] text-[#2E6F65] type-meta">
                <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
                <span>Academic Peer Mentoring Space</span>
              </div>

              {/* Art-Directed Graphic Headline */}
              <HeroHeadline />

              {/* Supporting Body Text (14-16px, line-height 1.68) */}
              <p className="type-body text-[#3A3735] max-w-132">
                Kelola jadwal sesi, pendaftaran kuota, materi belajar, sampai presensi dan evaluasi dalam satu tempat. Masuk pakai email kampusmu untuk mulai melihat sesi yang tersedia.
              </p>

              {/* Restrained Rectangular Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <button
                  type="button"
                  onClick={focusLoginForm}
                  className="px-5 py-2.5 rounded-xs bg-[#25252B] hover:bg-[#3A3735] text-white text-sm font-medium transition-colors cursor-pointer inline-flex items-center gap-2 stationery-shadow"
                >
                  <span>Mulai Masuk </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsProfileOpen(true)}
                  className="px-5 py-2.5 rounded-xs bg-[#FFFDF9] hover:bg-[#F3EDE2] border border-[#25252B]/25 text-[#25252B] text-sm font-medium transition-colors cursor-pointer"
                >
                  Inspect Tutor Card
                </button>
              </div>

              {/* Index-Card Style Highlights */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                {HERO_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className={`flex items-center gap-3 bg-[#FFFDF9] border border-[#D8CEB8] border-l-4 ${item.stripColor} rounded-xs px-3.5 py-2.5`}
                    >
                      <div
                        className={`w-8 h-8 rounded-xs flex items-center justify-center shrink-0 border border-black/5 ${item.iconStyle}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="type-meta text-[#57534E]">
                            {item.label}
                          </span>
                          <span className="type-meta text-[#57534E]/75">
                            {item.code}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-[#25252B] truncate block mt-0.5">
                          {item.value}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Existing Tutor Identification Card (Unchanged) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <TutorIdCard onOpenProfile={() => setIsProfileOpen(true)} />
            </div>
          </div>
        </ArchivalFolder>

        {/* ARCHIVAL WORKSPACE GRID */}
        <section id="portal-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom 1: Folder Autentikasi (ACCESS // SIGN IN) */}
          <div id="signin-box" className="lg:col-span-4">
            <ArchivalFolder
              tabLabel="ACCESS // SIGN IN"
              tabCode="FORM-01"
              tone="peach"
              stacked
              bodyClassName="p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-dashed border-[#D8CEB8]">
                <h2 className="type-section text-[#25252B]">Sign In</h2>
                <span className="px-2 py-0.5 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65] type-meta">
                  AUTO-ROLE
                </span>
              </div>

              <p className="type-body text-[#57534E] mb-5">
                Masukkan email kampus terdaftar dan password. Sistem otomatis menyesuaikan akses
                Mahasiswa, Tutor, atau Admin.
              </p>

              {error && (
                <div className="mb-4 p-3 rounded-xs bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block type-meta text-[#57534E] mb-1.5"
                  >
                    Email BINUS
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      ref={emailInputRef}
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="nama@binus.ac.id"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-sm text-[#25252B] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#D96B27]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block type-meta text-[#57534E] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Masukkan password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] text-sm text-[#25252B] placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-[#D96B27]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#25252B] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xs bg-[#D96B27] hover:bg-[#BF5819] disabled:bg-stone-300 text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 stationery-shadow"
                >
                  <span>{submitting ? 'Memverifikasi...' : 'Masuk Sekarang'}</span>
                  {!submitting && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-[#E6DEC8] flex items-center gap-2 text-xs text-[#57534E]">
                <CheckCircle2 className="w-4 h-4 text-[#2E6F65] shrink-0" />
                <span>Data sesi dan kehadiran tersimpan otomatis.</span>
              </div>
            </ArchivalFolder>
          </div>

          {/* Kolom 2: Folder Jadwal (TUTORING SESSIONS) dengan Paper Slips */}
          <div className="lg:col-span-4">
            <ArchivalFolder
              tabLabel="TUTORING SESSIONS"
              tabCode="SCHED-LOG"
              tone="mint"
              stacked
              bodyClassName="p-6 sm:p-7"
            >
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-dashed border-[#D8CEB8]">
                <h2 className="type-section text-[#25252B]">Agenda Terdekat</h2>
                <BookOpen className="w-5 h-5 text-[#2E6F65] shrink-0" />
              </div>

              {publicSessions.length > 0 ? (
                <div className="space-y-2.5">
                  {publicSessions.map((ses, index) => {
                    const sisaKursi = Math.max(
                      0,
                      ses.max_capacity - Number(ses.jumlah_pendaftar || 0)
                    );
                    return (
                      <button
                        key={ses.session_id}
                        type="button"
                        onClick={focusLoginForm}
                        className="w-full text-left p-3 rounded-xs bg-[#FAF7F2] hover:bg-[#FDECE2]/65 border border-[#D8CEB8] border-l-3 border-l-[#2E6F65] hover:border-l-[#D96B27] transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="type-meta text-[#2E6F65] truncate">
                            SLIP-0{index + 1} // {ses.subject_name}
                          </span>
                          <span className="type-meta px-2 py-0.5 rounded-xs bg-white border border-[#D8CEB8] text-[#25252B] shrink-0">
                            {sisaKursi > 0 ? `${sisaKursi} KURSI` : 'WAITLIST'}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#25252B] group-hover:text-[#D96B27] mt-1 line-clamp-1">
                          {ses.topic_title}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-[#57534E] mt-2 pt-1.5 border-t border-dashed border-[#D8CEB8]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-[#D96B27]" />
                            {new Date(ses.session_date).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#2E6F65]" />
                            {new Date(ses.session_date).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3" />
                            {ses.room_name}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="p-5 rounded-xs bg-[#FAF7F2] border border-dashed border-[#D8CEB8] text-center space-y-2">
                  <p className="text-sm font-semibold text-[#25252B]">Belum Ada Agenda Terbuka</p>
                  <p className="type-body text-[#57534E]">
                    Silakan masuk ke portal untuk melihat arsip sesi dan materi kuliah yang tersedia.
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={focusLoginForm}
                className="mt-4 w-full py-2.5 rounded-xs bg-[#FAF7F2] hover:bg-[#25252B] border border-[#25252B]/25 text-sm font-medium text-[#25252B] hover:text-white transition-colors cursor-pointer"
              >
                Reservasi Sesi Sekarang
              </button>
            </ArchivalFolder>
          </div>

          {/* Kolom 3: Stacked Library Index Cards (Panduan 01 - 03) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="type-meta text-[#57534E]">
                RESOURCES // SYSTEM INDEX
              </span>
              <span className="type-meta text-[#57534E]">3 CARDS</span>
            </div>

            {INFOGRAPHIC_STEPS.map((item) => (
              <div
                key={item.number}
                className="relative bg-[#FFFDF9] rounded-xs border border-[#D8CEB8] stationery-shadow overflow-hidden hover:border-[#25252B]/40 transition-colors"
              >
                <div
                  className={`px-3.5 py-1.5 border-b flex items-center justify-between ${item.stripBg}`}
                >
                  <span className="type-meta">{item.catalogCode}</span>
                  <span className="type-meta">STEP #{item.number}</span>
                </div>

                <div className="p-3.5 flex items-center gap-3">
                  <ChibiSprite variant={item.variant} alt={item.title} />

                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-[#25252B] truncate">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed mt-1">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <TutorProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onProceedToLogin={focusLoginForm}
      />

      <footer className="border-t border-[#D8CEB8] bg-[#F3EDE2]/60 py-5">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 type-meta text-[#57534E]">
          <span>PEER_TUTORING // ACADEMIC ARCHIVAL SYSTEM</span>
          <span>DESIGNED FOR COLLABORATIVE CAMPUS LEARNING</span>
        </div>
      </footer>
    </div>
  );
}
