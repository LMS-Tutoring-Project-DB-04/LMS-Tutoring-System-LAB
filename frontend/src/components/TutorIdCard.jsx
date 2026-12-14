import { useState } from 'react';
import { ShieldCheck, Sparkles, ArrowUpRight } from 'lucide-react';
import tutorMascot from '../assets/tutor-mascot.png';

export default function TutorIdCard({
  onOpenProfile,
  name = 'HANA',
  identity = 'Peer Tutor',
  faculty = 'Computer Science',
  specialization = 'Database & Algorithms',
  status = 'Active Tutor',
  code = 'PT-2026-01',
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 10).toFixed(2)),
      rotateY: Number((x * 12).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div className="relative w-full max-w-82.5 sm:max-w-87.5 mx-auto pt-7 select-none">
      {/* Tali Lanyard & Klip Penjepit Atas */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none">
        <div className="w-10 h-4 bg-[#2E6F65] rounded-t-md border-x border-t border-[#1F2937]/25" />
        <div className="w-14 h-6 rounded-md bg-linear-to-b from-[#F3EDE2] to-[#D6C7B2] border border-[#1F2937]/25 shadow-xs flex items-center justify-center">
          <div className="w-6 h-2 rounded-xs bg-[#1F2937]" />
        </div>
      </div>

      {/* Lembar Kartu Latar Miring */}
      <div className="absolute inset-x-3 top-11 bottom-1 bg-[#E6F2F0] rounded-3xl border border-[#2E6F65]/30 -rotate-6 pointer-events-none" />

      {/* Pin Stiker Samping */}
      <div className="hidden sm:flex absolute -right-5 top-28 z-30 w-13 h-13 rounded-full bg-[#2E6F65] text-white border-2 border-white shadow-sm rotate-12 flex-col items-center justify-center leading-none pointer-events-none">
        <span className="font-tech text-[9px] font-bold tracking-widest">ID</span>
        <span className="font-tech text-[9px] font-bold tracking-widest mt-0.5">PASS</span>
      </div>

      {/* Kartu Utama Interaktif (3D Tilt + Clickable) */}
      <div
        role="button"
        tabIndex={0}
        onClick={onOpenProfile}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenProfile?.();
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={`Buka profil akademik ${name}`}
        style={{
          transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
        className="relative z-20 bg-white rounded-3xl border-2 border-[#1F2937]/20 shadow-md hover:shadow-xl -rotate-3 hover:rotate-0 transition-all duration-200 ease-out cursor-pointer group focus:outline-none focus:ring-4 focus:ring-[#D96B27]/30"
      >
        {/* Header Strip Charcoal */}
        <div className="bg-[#1F2937] text-white px-5 pt-5 pb-3.5 rounded-t-[21px]">
          <div className="w-14 h-2 rounded-full bg-[#FAF7F2] mx-auto mb-3 border border-black/30" />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#D96B27] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="leading-none text-left">
                <span className="font-tech text-[9px] font-bold tracking-wider uppercase text-[#FDECE2] block">
                  ACADEMIC PERSONNEL DATABASE
                </span>
                <span className="font-tech text-[9px] text-stone-400 tracking-wider block mt-0.5">
                  TUTOR PROFILE / {code}
                </span>
              </div>
            </div>

            {/* Barcode Teknis */}
            <div className="flex items-center gap-0.5 opacity-70" aria-hidden="true">
              <span className="w-0.5 h-4 bg-white" />
              <span className="w-1 h-4 bg-white" />
              <span className="w-0.5 h-4 bg-[#D96B27]" />
              <span className="w-1 h-4 bg-white" />
              <span className="w-0.5 h-4 bg-white" />
            </div>
          </div>
        </div>

        {/* Area Potret Karakter (Overlapping Layered Portrait) */}
        <div className="relative bg-linear-to-b from-[#FDECE2]/90 via-[#FFF8F0] to-[#E6F2F0]/70 px-4 pt-3 overflow-visible">
          {/* Halftone */}
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(#D96B27 1px, transparent 1px)',
              backgroundSize: '13px 13px',
            }}
          />

          {/* Watermark Nama Besar */}
          <div
            aria-hidden="true"
            className="font-display absolute top-3 inset-x-0 text-center font-bold text-[68px] leading-none tracking-tighter text-[#D96B27]/15 pointer-events-none"
          >
            {name}
          </div>

          {/* Indikator Interaktif */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#E6DEC8] font-tech text-[10px] font-bold text-[#2E6F65]">
              <Sparkles className="w-2.5 h-2.5 text-[#D96B27]" />
              {status.toUpperCase()}
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#1F2937] text-white text-[10px] font-semibold group-hover:bg-[#D96B27] transition-colors">
              <span>Inspect</span>
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>

          {/* Karakter Tutor Overlapping Batas */}
          <div className="relative z-10 flex justify-center -mt-1">
            <img
              src={tutorMascot}
              alt={`Karakter Tutor ${name}`}
              className="w-60 sm:w-64 h-64 object-cover object-top mix-blend-multiply drop-shadow-xs transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* Panel Informasi Identitas Bawah */}
        <div className="relative z-20 bg-[#FFF8F0] border-t border-[#E6DEC8] px-4 py-3.5 rounded-b-[21px]">
          <div className="flex items-end gap-3">
            {/* Plat Nama */}
            <div className="-mt-9 bg-linear-to-br from-[#F3EDE2] to-[#E6DEC8] border border-[#1F2937]/25 rounded-xl px-4 py-2.5 shadow-xs shrink-0">
              <span className="font-tech text-[9px] font-bold uppercase tracking-widest text-[#D96B27] block leading-none mb-1">
                NAME
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-[#1F2937] leading-none">
                {name}
              </span>
            </div>

            {/* Metadata Terstruktur */}
            <div className="min-w-0 flex-1 grid grid-cols-2 gap-x-2 gap-y-1.5 text-left">
              <div>
                <span className="font-tech text-[9px] font-bold uppercase tracking-wider text-[#2E6F65] block leading-none">
                  IDENTITY
                </span>
                <span className="text-[11px] font-bold text-[#1F2937] truncate block mt-0.5">
                  {identity}
                </span>
              </div>
              <div>
                <span className="font-tech text-[9px] font-bold uppercase tracking-wider text-[#2E6F65] block leading-none">
                  FACULTY
                </span>
                <span className="text-[11px] font-bold text-[#1F2937] truncate block mt-0.5">
                  {faculty}
                </span>
              </div>
              <div className="col-span-2 pt-1 border-t border-[#E6DEC8]">
                <span className="font-tech text-[9px] font-bold uppercase tracking-wider text-[#57534E] block truncate">
                  SPECIALIZATION // <strong className="text-[#1F2937]">{specialization}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
