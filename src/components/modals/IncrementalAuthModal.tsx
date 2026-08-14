import React from 'react';
import { IPluginProvider } from '../../services/ServiceConnectionManager';

interface IncrementalAuthModalProps {
  isOpen: boolean;
  provider: IPluginProvider | null;
  onConfirm: () => void;
  onCancel: () => void;
  isAuthorizing?: boolean;
}

export const IncrementalAuthModal: React.FC<IncrementalAuthModalProps> = ({
  isOpen,
  provider,
  onConfirm,
  onCancel,
  isAuthorizing = false,
}) => {
  if (!isOpen || !provider) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Google OAuth Header */}
        <div className="flex items-center justify-between border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-4">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <div>
              <span className="text-xs font-bold uppercase text-[#757684]">
                Google Incremental OAuth 2.0
              </span>
              <div className="font-extrabold text-sm text-[#191c1d] dark:text-[#e1e3e4]">
                Requesting {provider.name} Scope
              </div>
            </div>
          </div>

          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            Read-Only
          </span>
        </div>

        {/* Service Icon Badge */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
          <div className="p-3.5 rounded-2xl bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
            <span className="material-symbols-outlined text-[28px]">
              {provider.iconName}
            </span>
          </div>
          <div>
            <h3 className="font-bold text-base text-[#191c1d] dark:text-[#e1e3e4]">
              {provider.name}
            </h3>
            <p className="text-xs text-[#757684] mt-0.5">
              {provider.description}
            </p>
          </div>
        </div>

        {/* Scope details */}
        <div className="space-y-3">
          <div className="text-xs font-bold text-[#191c1d] dark:text-[#e1e3e4]">
            Requested Permission Scope:
          </div>

          <div className="p-3 rounded-xl bg-[#f3f4f5] dark:bg-[#252832] border border-[#e1e3e4] dark:border-[#2a2d36] text-[11px] font-mono text-[#24389c] dark:text-[#bac3ff] break-all">
            {provider.requiredScopes[0] || 'https://www.googleapis.com/auth/read-only'}
          </div>

          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-xs space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base">shield</span>
              Incremental Access Guarantee
            </div>
            <p className="text-[11px] leading-relaxed text-[#58627b] dark:text-[#bac3ff]">
              This grants access <strong>ONLY</strong> to {provider.name}. Other services like Gmail, Drive, Calendar, or Photos are NOT accessed unless authorized separately.
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            disabled={isAuthorizing}
            className="px-5 py-3 rounded-full text-xs font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
          >
            Deny
          </button>
          <button
            onClick={onConfirm}
            disabled={isAuthorizing}
            className="px-6 py-3 rounded-full bg-[#24389c] text-white text-xs font-semibold hover:bg-[#3f51b5] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
          >
            {isAuthorizing ? (
              <>
                <span className="material-symbols-outlined text-base animate-spin">sync</span>
                Authorizing Scope...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-base">check</span>
                Allow & Connect {provider.name}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
