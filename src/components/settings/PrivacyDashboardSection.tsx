import React from 'react';
import { PrivacyMetrics } from '../../services/PrivacyManager';
import { IPluginProvider } from '../../services/ServiceConnectionManager';

interface PrivacyDashboardSectionProps {
  metrics: PrivacyMetrics;
  providers: IPluginProvider[];
  onDeleteIndexClick: () => void;
  onDisconnectAllClick: () => void;
}

export const PrivacyDashboardSection: React.FC<PrivacyDashboardSectionProps> = ({
  metrics,
  providers,
  onDeleteIndexClick,
  onDisconnectAllClick,
}) => {
  const connectedServices = providers.filter((p) => p.isConnected);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Trust Messages Banner */}
      <div className="p-5 rounded-[24px] bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-base">shield_heart</span>
          <span>Privacy & Security Commitments</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">check_circle</span>
            <span>Your data stays private.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">check_circle</span>
            <span>Only connected services are searched.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">check_circle</span>
            <span>Disconnect anytime.</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">check_circle</span>
            <span>Delete your local search index whenever you want.</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-2">
            Privacy Dashboard
            <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">
              verified_user
            </span>
          </h3>
          <p className="text-xs text-[#757684]">
            Your personal data stays on your device. Zero external cloud processing.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-xs font-bold w-fit">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>{metrics.privacyStatus}</span>
        </div>
      </div>

      {/* Main Grid Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Encryption & Storage Card */}
        <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
              <span className="material-symbols-outlined text-[24px]">key</span>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#757684]">
                Encryption & Key
              </div>
              <div className="text-sm font-extrabold text-[#191c1d] dark:text-[#e1e3e4]">
                {metrics.encryptionStatus}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#58627b] dark:text-[#bac3ff] border-t border-[#f0f1f2] dark:border-[#2a2d36] pt-3">
            <div className="flex justify-between">
              <span>Local Index Storage Used:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {metrics.storageUsedMB} MB
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Last Background Sync:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {metrics.lastBackgroundSync}
              </strong>
            </div>
          </div>
        </div>

        {/* Connected Sources List Card */}
        <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#757684]">
            Connected Cloud Sources ({connectedServices.length})
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {connectedServices.length > 0 ? (
              connectedServices.map((service) => (
                <span
                  key={service.id}
                  className="px-3 py-1.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4] dark:border-[#2a2d36] text-xs font-semibold text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base text-[#24389c] dark:text-[#bac3ff]">
                    {service.iconName}
                  </span>
                  {service.name}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#757684]">No cloud services connected.</span>
            )}
          </div>

          <p className="text-[11px] text-[#757684] pt-1 leading-relaxed">
            All connected APIs use Google official read-only OAuth 2.0 scopes. No write permissions requested.
          </p>
        </div>
      </div>

      {/* Indexed Content Breakdown */}
      <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-4">
        <div className="text-xs font-bold uppercase tracking-wider text-[#757684]">
          Indexed Content Metrics
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center space-y-1">
            <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">
              folder_open
            </span>
            <span className="text-lg font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
              {metrics.filesCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-[#757684]">Files</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center space-y-1">
            <span className="material-symbols-outlined text-red-500 text-xl">
              mail
            </span>
            <span className="text-lg font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
              {metrics.emailsCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-[#757684]">Emails</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center space-y-1">
            <span className="material-symbols-outlined text-amber-500 text-xl">
              photo_library
            </span>
            <span className="text-lg font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
              {metrics.photosCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-[#757684]">Photos</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-center space-y-1">
            <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">
              calendar_month
            </span>
            <span className="text-lg font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
              {metrics.calendarEventsCount.toLocaleString()}
            </span>
            <span className="text-[11px] text-[#757684]">Calendar Events</span>
          </div>
        </div>
      </div>

      {/* Action Buttons Group */}
      <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#757684]">
          Privacy Controls
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            onClick={onDeleteIndexClick}
            className="flex-1 py-3 px-4 rounded-full border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">folder_delete</span>
            Delete Local Search Index
          </button>

          <button
            disabled
            className="flex-1 py-3 px-4 rounded-full border border-[#c5c5d4]/50 dark:border-[#2a2d36] text-[#757684] text-xs font-semibold opacity-60 cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">download</span>
            Export My Data (Coming Soon)
          </button>

          <button
            onClick={onDisconnectAllClick}
            className="flex-1 py-3 px-4 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">link_off</span>
            Disconnect All Services
          </button>
        </div>
      </div>
    </div>
  );
};
