import React from 'react';

interface DisconnectModalProps {
  isOpen: boolean;
  serviceName: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDisconnecting?: boolean;
}

export const DisconnectModal: React.FC<DisconnectModalProps> = ({
  isOpen,
  serviceName,
  onConfirm,
  onCancel,
  isDisconnecting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Warning Icon Badge */}
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px]">link_off</span>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4]">
            Disconnect {serviceName}?
          </h3>
          <p className="text-xs sm:text-sm text-[#58627b] dark:text-[#bac3ff] leading-relaxed">
            This will remove the local search index created from <strong>{serviceName}</strong>.
          </p>
          <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-xs text-[#757684] flex items-center gap-2 mt-2">
            <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-base shrink-0">
              shield
            </span>
            <span>Your files inside {serviceName} will <strong>NOT</strong> be deleted from the cloud.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            disabled={isDisconnecting}
            className="px-5 py-3 rounded-full text-xs font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDisconnecting}
            className="px-6 py-3 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
          >
            {isDisconnecting ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">sync</span>
                Disconnecting...
              </>
            ) : (
              'Disconnect'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
