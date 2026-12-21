import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title = 'Batalkan pendaftaran?',
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Batalkan',
  loading = false,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#25252B]/45 backdrop-blur-[1px]"
      onClick={() => !loading && onCancel?.()}
    >
      <div
        className="w-full max-w-md bg-[#FFFDF9] border border-[#D8CEB8] border-t-4 border-t-[#D96B27] rounded-xs p-5 sm:p-6 stationery-shadow space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xs bg-[#FDECE2] border border-[#E8C5B0] text-[#D96B27] flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="type-meta text-[#9A3412] block">KONFIRMASI AKSI</span>
              <h3 className="text-lg font-semibold text-[#25252B] leading-tight mt-0.5">
                {title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Tutup"
            className="p-1 rounded-xs text-[#57534E] hover:bg-[#F3EDE2] hover:text-[#25252B] cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Deskripsi Sesi */}
        <div className="p-3.5 rounded-xs bg-[#FAF7F2] border border-dashed border-[#D8CEB8] text-sm text-[#3A3735] leading-relaxed">
          {description}
        </div>

        {/* Tombol: Cancel dulu, baru Batalkan */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2 rounded-xs bg-white hover:bg-[#F3EDE2] border border-[#D8CEB8] text-xs font-semibold text-[#25252B] transition-colors cursor-pointer disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xs bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Membatalkan...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
