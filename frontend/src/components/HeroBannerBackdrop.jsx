export default function HeroBannerBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 rounded-b-sm rounded-tr-sm overflow-hidden pointer-events-none select-none"
    >
      {/* Layer 1: Kertas Grafik Akademik */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(217, 107, 39, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 107, 39, 0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Layer 2: Lubang Binder Kertas di Sisi Kiri */}
      <div className="hidden sm:flex flex-col justify-between py-12 absolute left-3 inset-y-0 opacity-55">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FAF7F2] border border-[#C9BEA6]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FAF7F2] border border-[#C9BEA6]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FAF7F2] border border-[#C9BEA6]" />
      </div>

      {/* Layer 3: Lembaran Kertas Scrapbook Miring */}
      <div className="absolute -left-8 -bottom-12 w-80 h-60 bg-[#E6F2F0]/90 border-t border-r border-[#2E6F65]/25 -rotate-2" />
      <div className="hidden lg:block absolute right-10 top-6 w-72 h-72 bg-[#F9DCE5]/45 border border-[#D96EAB]/20 rotate-3" />

      {/* Layer 4: Pola Titik Halftone */}
      <div
        className="absolute right-6 top-5 w-44 h-36 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(#2E6F65 1.3px, transparent 1.3px)',
          backgroundSize: '11px 11px',
        }}
      />

      {/* Layer 5: Cincin Orbit & Panah Tangan */}
      <div className="hidden sm:block absolute right-64 -top-14 w-60 h-60 rounded-full border border-dashed border-[#D96B27]/35" />

      <svg
        viewBox="0 0 120 60"
        fill="none"
        className="hidden lg:block absolute left-[52%] top-12 w-24 h-12 text-[#2E6F65]/60 animate-float-slow"
      >
        <path
          d="M6 42C28 18 68 14 106 28"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M96 20L108 29L94 34"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Layer 6: Corner Registration Marks */}
      <span className="absolute right-3 top-3 w-3 h-3 border-t border-r border-[#25252B]/35" />
      <span className="absolute left-3 bottom-3 w-3 h-3 border-b border-l border-[#25252B]/35" />
      <span className="absolute right-3 bottom-3 w-3 h-3 border-b border-r border-[#25252B]/35" />

      {/* Layer 7: Anotasi Teknis */}
      <span className="hidden md:block font-tech text-xs text-[#2E6F65]/60 absolute left-[48%] bottom-14 -rotate-3 animate-float-slow">
        ∑(skill + peer) → mastery
      </span>
      <span className="hidden sm:block font-tech text-[10px] text-[#57534E]/70 absolute right-6 bottom-3">
        FIG.01 — MENTOR_ID_PASS
      </span>
    </div>
  );
}
