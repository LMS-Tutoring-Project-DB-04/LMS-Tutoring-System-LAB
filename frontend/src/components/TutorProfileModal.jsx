import { X, Users, CalendarCheck, BookOpen, ArrowRight, ShieldCheck } from 'lucide-react';
import tutorMascot from '../assets/tutor-mascot.png';

export default function TutorProfileModal({ isOpen, onClose, onProceedToLogin }) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutor-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25252B]/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div className="relative w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        {/* Tab Atas */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-t-sm bg-[#25252B] text-[#FDECE2] border border-b-0 border-[#25252B] -mb-px">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D96B27]" />
          <span className="font-tech text-[10px] font-bold tracking-[0.14em] uppercase">
            KENALAN DULU
          </span>
        </div>

        {/* Lembar Utama Modal */}
        <div className="bg-[#FFFDF9] rounded-b-sm rounded-tr-sm border-2 border-[#25252B] stationery-shadow-ink overflow-hidden">
          <div className="bg-[#F3EDE2] border-b border-[#D8CEB8] px-6 py-3 flex items-center justify-between">
            <span className="font-tech text-[10px] uppercase tracking-wider text-[#57534E]">
              Maskot & Pemandu LMS Tutoring
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panduan"
              className="p-1 rounded-xs border border-[#D8CEB8] bg-white text-[#25252B] hover:bg-[#25252B] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-xs bg-[#FDECE2] border border-[#D8CEB8] overflow-hidden shrink-0">
                <img
                  src={tutorMascot}
                  alt="Hana Maskot LMS Tutoring"
                  className="w-full h-full object-cover object-top mix-blend-multiply"
                />
              </div>
              <div>
                <span className="inline-block px-2 py-0.5 rounded-xs bg-[#E6F2F0] border border-[#B8D8D2] text-[#2E6F65] font-tech text-[10px] font-bold">
                  WEB GUIDE
                </span>
                <h3
                  id="tutor-modal-title"
                  className="font-display text-2xl font-bold text-[#25252B] mt-1"
                >
                  HANA
                </h3>
                <p className="text-xs text-[#57534E]">
                  Teman belajarmu di LMS Tutoring BINUS @Malang
                </p>
              </div>
            </div>

            <div className="text-sm text-[#3A3735] leading-relaxed bg-[#FAF7F2] p-4 rounded-xs border border-[#D8CEB8] archival-double-frame">
              “Halo! Aku Hana, pemandu di LMS Tutoring. Lewat sini kamu bisa cek jadwal sesi,
              daftar sebelum kuota penuh, akses materi, sampai isi presensi dan evaluasi.”
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white p-3 rounded-xs border border-[#D8CEB8]">
                <Users className="w-4 h-4 text-[#D96B27] mx-auto mb-1" />
                <span className="font-display text-base font-bold text-[#25252B] block">3 Peran</span>
                <span className="font-tech text-[10px] uppercase text-[#57534E]">Mhs, Tutor, Admin</span>
              </div>
              <div className="bg-white p-3 rounded-xs border border-[#D8CEB8]">
                <CalendarCheck className="w-4 h-4 text-[#2E6F65] mx-auto mb-1" />
                <span className="font-display text-base font-bold text-[#25252B] block">Otomatis</span>
                <span className="font-tech text-[10px] uppercase text-[#57534E]">Kuota & Waitlist</span>
              </div>
              <div className="bg-white p-3 rounded-xs border border-[#D8CEB8]">
                <BookOpen className="w-4 h-4 text-[#B45309] mx-auto mb-1" />
                <span className="font-display text-base font-bold text-[#25252B] block">Lengkap</span>
                <span className="font-tech text-[10px] uppercase text-[#57534E]">Materi & Presensi</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6DEC8]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xs border border-[#D8CEB8] bg-white text-xs font-bold text-[#57534E] hover:text-[#25252B] cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToLogin?.();
                }}
                className="px-5 py-2 rounded-xs bg-[#D96B27] hover:bg-[#BF5819] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer stationery-shadow"
              >
                <span>Masuk & Lihat Jadwal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
