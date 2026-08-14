import React from 'react';

interface DeleteIndexModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export const DeleteIndexModal: React.FC<DeleteIndexModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  isDeleting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Warning Badge */}
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px]">folder_delete</span>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4]">
            Delete Local Search Index?
          </h3>

          <p className="text-xs text-[#58627b] dark:text-[#bac3ff]">
            This will permanently remove local search artifacts:
          </p>

          <div className="p-4 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] space-y-1.5 text-xs text-[#454652] dark:text-[#c5c5d4]">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 text-sm">remove_circle_outline</span>
              <span>Search history & recent queries</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 text-sm">remove_circle_outline</span>
              <span>Indexed file metadata & OCR tokens</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 text-sm">remove_circle_outline</span>
              <span>Cached document previews</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-red-500 text-sm">remove_circle_outline</span>
              <span>AI vector embeddings</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
            <span className="material-symbols-outlined text-base shrink-0">check_circle</span>
            <span>Your Google Drive, Gmail, and Calendar cloud data remain safely connected.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-5 py-3 rounded-full text-xs font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-6 py-3 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">sync</span>
                Deleting Index...
              </>
            ) : (
              'Delete Index'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
