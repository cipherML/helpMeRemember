import React from 'react';

interface LogoutModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoggingOut?: boolean;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  isLoggingOut = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Logout Badge */}
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center">
          <span className="material-symbols-outlined text-[32px]">logout</span>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4]">
            Logout?
          </h3>

          <div className="space-y-2 text-xs sm:text-sm text-[#58627b] dark:text-[#bac3ff] leading-relaxed">
            <p className="font-semibold text-[#191c1d] dark:text-[#e1e3e4]">
              This will
            </p>
            <ul className="space-y-1.5 list-disc list-inside text-[#757684]">
              <li>Sign you out of Remember</li>
              <li>Remove locally stored search indexes</li>
              <li>Delete cached metadata</li>
              <li>Stop background synchronization</li>
            </ul>
          </div>

          <p className="text-xs text-[#58627b] dark:text-[#bac3ff] pt-1">
            Your cloud data will remain untouched.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            disabled={isLoggingOut}
            className="px-5 py-3 rounded-full text-xs font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoggingOut}
            className="px-6 py-3 rounded-full bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
          >
            {isLoggingOut ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">sync</span>
                Signing Out...
              </>
            ) : (
              'Logout'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
