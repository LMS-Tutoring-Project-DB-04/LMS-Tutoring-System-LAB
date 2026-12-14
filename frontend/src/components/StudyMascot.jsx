import tutorMascot from '../assets/tutor-mascot.png';

export default function StudyMascot() {
  return (
    <div className="relative w-full max-w-sm mx-auto select-none">
      {/* Latar belakang organik hangat */}
      <div className="absolute inset-x-4 top-8 bottom-2 bg-[#F3EDE2] rounded-4xl -rotate-2 border border-[#E6DEC8]" />

      <div className="relative z-10 flex flex-col items-center">
        <img
          src={tutorMascot}
          alt="Peer Tutor Mascot"
          className="w-72 sm:w-80 h-auto object-contain mix-blend-multiply drop-shadow-xs"
        />
        {/* Speech bubble santai */}
        <div className="-mt-4 bg-white border border-[#E6DEC8] px-4 py-2 rounded-2xl shadow-xs text-xs font-medium text-[#1F2937]">
          "Bingung materi kuliah? Yuk diskusi bareng di sesi minggu ini!"
        </div>
      </div>
    </div>
  );
}
