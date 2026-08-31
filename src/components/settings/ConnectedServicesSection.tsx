import React from 'react';
import { IPluginProvider } from '../../services/ServiceConnectionManager';

interface ConnectedServicesSectionProps {
  providers: IPluginProvider[];
  onDisconnectClick: (provider: IPluginProvider) => void;
  onConnectClick: (provider: IPluginProvider) => void;
  onSyncClick?: (provider: IPluginProvider) => void;
  syncingProviderId?: string | null;
}

export const ConnectedServicesSection: React.FC<ConnectedServicesSectionProps> = ({
  providers,
  onDisconnectClick,
  onConnectClick,
  onSyncClick,
  syncingProviderId,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4]">
            Connected Services
          </h3>
          <p className="text-xs text-[#757684]">
            Manage individual data sources indexed for natural language search.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
          {providers.filter((p) => p.isConnected).length} Active Connections
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {providers.map((p) => {
          const isSyncingThis = syncingProviderId === p.id;

          return (
            <div
              key={p.id}
              className={`p-5 rounded-[24px] border transition-all flex flex-col justify-between space-y-4 ${
                p.isConnectable
                  ? p.isConnected
                    ? 'bg-white dark:bg-[#1a1c22] border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs hover:border-[#24389c]/50'
                    : 'bg-white dark:bg-[#1a1c22] border-[#e1e3e4] dark:border-[#2a2d36]'
                  : 'bg-[#f3f4f5]/60 dark:bg-[#1a1c22]/40 border-[#e1e3e4]/50 dark:border-[#2a2d36]/50 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-3 rounded-2xl ${
                      p.isConnected
                        ? 'bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]'
                        : 'bg-[#f3f4f5] dark:bg-[#252832] text-[#757684]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[26px]">
                      {p.iconName}
                    </span>
                  </div>

                  <div>
                    <div className="font-bold text-sm text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-2">
                      {p.name}
                      {!p.isConnectable && (
                        <span className="text-[10px] font-semibold bg-[#e1e3e4] dark:bg-[#2e313b] text-[#454652] dark:text-[#c5c5d4] px-2 py-0.5 rounded-md">
                          Coming Soon
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#757684] block mt-0.5">
                      {p.category}
                    </span>
                  </div>
                </div>

                {/* Status Badge */}
                {p.isConnected ? (
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                    <span className="material-symbols-outlined text-xs">check_circle</span>
                    Connected
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#757684] bg-[#f3f4f5] dark:bg-[#252832] px-2.5 py-1 rounded-full shrink-0">
                    Not Connected
                  </span>
                )}
              </div>

              {/* Description / Summary */}
              <div className="space-y-1.5">
                <p className="text-xs text-[#58627b] dark:text-[#bac3ff] leading-relaxed">
                  {p.description}
                </p>

                {p.isConnected && (
                  <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                    <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] bg-[#f3f4f5] dark:bg-[#252832] px-2.5 py-1 rounded-lg">
                      {p.itemsCount > 0
                        ? `${p.itemsCount.toLocaleString()} ${p.id === 'gmail' ? 'emails' : 'items'} indexed`
                        : `Ready to sync ${p.id === 'gmail' ? 'emails' : 'files'}`}
                    </span>
                  </div>
                )}

                {p.id === 'gmail' && (
                  <p className="text-[10px] text-[#757684] leading-normal pt-1">
                    Remember uses read-only Gmail access to make your emails searchable. Remember cannot send, modify, or delete your emails.
                  </p>
                )}
              </div>

              {/* Bottom Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#f0f1f2] dark:border-[#2a2d36]">
                <span className="text-[11px] text-[#757684] flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">sync</span>
                  {p.isConnected
                    ? `Last synced: ${p.lastSync}`
                    : 'Sync disabled'}
                </span>

                <div className="flex items-center gap-2">
                  {p.isConnectable ? (
                    p.isConnected ? (
                      <>
                        {onSyncClick && (
                          <button
                            onClick={() => onSyncClick(p)}
                            disabled={isSyncingThis}
                            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#24389c]/10 hover:bg-[#24389c]/20 text-[#24389c] dark:text-[#bac3ff] transition-colors flex items-center gap-1 disabled:opacity-50"
                          >
                            <span className={`material-symbols-outlined text-sm ${isSyncingThis ? 'animate-spin' : ''}`}>
                              sync
                            </span>
                            {isSyncingThis ? 'Syncing...' : 'Sync Now'}
                          </button>
                        )}
                        <button
                          onClick={() => onDisconnectClick(p)}
                          className="px-3 py-1.5 rounded-full text-xs font-semibold border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          Disconnect
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => onConnectClick(p)}
                        className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#24389c] text-white hover:bg-[#3f51b5] transition-colors shadow-xs"
                      >
                        Connect
                      </button>
                    )
                  ) : (
                    <button
                      disabled
                      className="px-3 py-1.5 rounded-full text-xs font-medium text-[#757684] bg-[#e1e3e4]/50 dark:bg-[#252832]/50 cursor-not-allowed"
                    >
                      Disabled
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
