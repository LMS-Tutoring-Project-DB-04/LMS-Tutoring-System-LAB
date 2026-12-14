import chibiSheet from '../assets/chibi-sheet.png';

const SPRITE_OFFSET = {
  welcome: '-left-1 -top-2',     // Zoom ke chibi kiri: menyapa (01)
  study: '-left-22 -top-8',      // Zoom ke chibi tengah: laptop & topi wisuda (02)
  ask: '-left-43 -top-2',        // Zoom ke chibi kanan: berpikir & tanda tanya (03)
};

export default function ChibiSprite({ variant = 'welcome', alt = 'Chibi Tutor' }) {
  const offsetClass = SPRITE_OFFSET[variant] || SPRITE_OFFSET.welcome;

  return (
    <div className="w-20 h-20 rounded-xs bg-[#FAF7F2] border border-[#D8CEB8] relative overflow-hidden shrink-0 select-none">
      {/* Tanda sudut spesimen arsip */}
      <span
        aria-hidden="true"
        className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-[#25252B]/40 z-10 pointer-events-none"
      />
      <span
        aria-hidden="true"
        className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-[#25252B]/40 z-10 pointer-events-none"
      />

      <img
        src={chibiSheet}
        alt={alt}
        className={`absolute w-64 max-w-none h-auto mix-blend-multiply pointer-events-none ${offsetClass}`}
      />
    </div>
  );
}
