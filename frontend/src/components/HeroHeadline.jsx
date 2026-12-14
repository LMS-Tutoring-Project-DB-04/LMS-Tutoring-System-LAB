export default function HeroHeadline() {
  return (
    <div className="relative select-none pt-1 pb-2 max-w-xl">
      {/* Baris Metadata Editorial Atas (Rata Kiri) */}
      <div className="flex items-center gap-2.5 mb-2.5">
        <span className="inline-block w-2 h-2 bg-[#D96B27] rotate-45 shrink-0" />
        <span className="type-meta text-[#2E6F65]">
          ACADEMIC COLLABORATION / 001
        </span>
        <span className="hidden sm:inline-block h-px w-12 bg-[#25252B]/20" />
      </div>

      {/* Komposisi Judul Grafis Asimetris */}
      <h1 aria-label="Peer Tutoring" className="relative">
        {/* Baris 1: PEER (Rata Kiri, Italic Condensed + Lapisan Outline) */}
        <span className="relative inline-block">
          <span
            aria-hidden="true"
            className="type-hero italic font-bold uppercase text-stroke-editorial absolute left-1.5 top-1.5 -skew-x-6 -rotate-1 pointer-events-none"
          >
            PEER
          </span>

          <span className="type-hero italic font-extrabold uppercase text-[#25252B] inline-block -skew-x-6 -rotate-1 relative z-10">
            PEER
          </span>

          {/* Anotasi Mikro di Samping Kanan PEER */}
          <span
            aria-hidden="true"
            className="hidden sm:inline-flex flex-col ml-3.5 align-top pt-1 type-meta text-[#57534E]"
          >
            <span>KNOWLEDGE // SHARED</span>
            <span className="text-[#2E6F65]">CHAPTER 01</span>
          </span>
        </span>

        {/* Baris 2: TUTORING (Offset Asimetris ke Kanan + Keyword Accent) */}
        <span className="block sm:ml-12 mt-1 relative">
          <span className="relative inline-block">
            <span
              aria-hidden="true"
              className="type-hero font-extrabold uppercase text-[#25252B]/10 absolute left-1 top-1 -skew-x-3 pointer-events-none"
            >
              TUTORING
            </span>

            <span className="type-hero font-extrabold uppercase text-[#D96B27] inline-block -skew-x-3 relative z-10">
              TUTORING
            </span>

            {/* Garis Bawah Geometris */}
            <span
              aria-hidden="true"
              className="block h-1 w-4/5 bg-linear-to-r from-[#25252B] via-[#2E6F65] to-transparent -skew-x-12 mt-1.5"
            />
          </span>
        </span>
      </h1>

      {/* Sub-label Teknis Bawah dengan Variasi Alignment */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 max-w-md">
        <span className="type-meta px-2.5 py-0.5 bg-[#25252B] text-[#FFF8F0] rounded-xs">
          PEER NETWORK — MALANG
        </span>
        <span className="type-meta text-[#57534E] text-right">
          LEARN TOGETHER. GROW TOGETHER.
        </span>
      </div>
    </div>
  );
}
