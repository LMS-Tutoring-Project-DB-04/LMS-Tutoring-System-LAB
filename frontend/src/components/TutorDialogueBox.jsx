import { MessageSquareText, ArrowRight, ArrowLeftRight } from 'lucide-react';
import ChibiSprite from './ChibiSprite';

export default function TutorDialogueBox({
  speaker = 'HANA // PEER TUTOR',
  chapterTag = 'SCENE LOG',
  variant = 'welcome',
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  return (
    <div className="relative bg-[#FFFDF9] border border-[#D8CEB8] rounded-xs p-4 sm:p-5 stationery-shadow">
      {/* Registration mark sudut kanan atas */}
      <span
        aria-hidden="true"
        className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#25252B]/35 pointer-events-none"
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* Potret Chibi sesuai konteks pose */}
        <ChibiSprite variant={variant} alt={speaker} />

        {/* Area Teks Dialog VN */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-[#25252B] text-[#FFFDF9] type-meta">
              <MessageSquareText className="w-3 h-3 text-[#D96B27]" />
              <span>{speaker}</span>
            </span>
            <span className="type-meta text-[#2E6F65]">{chapterTag}</span>
          </div>

          <p className="type-body text-[#3A3735]">{message}</p>
        </div>

        {/* Tombol Aksi */}
        {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
          <div className="shrink-0 flex flex-wrap items-center gap-2">
            {secondaryActionLabel && onSecondaryAction && (
              <button
                type="button"
                onClick={onSecondaryAction}
                className="px-3.5 py-2 rounded-xs bg-[#FAF7F2] hover:bg-[#25252B] text-[#25252B] hover:text-[#FFFDF9] border border-[#25252B] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#D96B27]" />
                <span>{secondaryActionLabel}</span>
              </button>
            )}

            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="px-4 py-2 rounded-xs bg-[#FDECE2] hover:bg-[#D96B27] text-[#9A3412] hover:text-white border border-[#E8C5B0] text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>{actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
