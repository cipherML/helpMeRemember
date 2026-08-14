import React, { useState } from 'react';
import { serviceConnectionManager, IPluginProvider } from '../../services/ServiceConnectionManager';
import { IncrementalAuthModal } from '../modals/IncrementalAuthModal';
import { ServiceIndexingModal } from '../modals/ServiceIndexingModal';

interface ConnectServicesScreenProps {
  onContinue: () => void;
  onBack: () => void;
}

export const ConnectServicesScreen: React.FC<ConnectServicesScreenProps> = ({ onContinue, onBack }) => {
  const [providers, setProviders] = useState<IPluginProvider[]>(() =>
    serviceConnectionManager.getAllProviders()
  );

  // Modals state
  const [selectedAuthProvider, setSelectedAuthProvider] = useState<IPluginProvider | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const [indexingProvider, setIndexingProvider] = useState<IPluginProvider | null>(null);

  const handleConnectClick = (provider: IPluginProvider) => {
    if (!provider.isConnectable) return;

    if (provider.isConnected) {
      // If already connected, disconnect on click
      serviceConnectionManager.disconnectService(provider.id).then(() => {
        setProviders([...serviceConnectionManager.getAllProviders()]);
      });
      return;
    }

    // Open Incremental OAuth Permission Modal
    setSelectedAuthProvider(provider);
  };

  const handleAuthConfirm = async () => {
    if (!selectedAuthProvider) return;
    setIsAuthorizing(true);

    await serviceConnectionManager.authenticateService(selectedAuthProvider.id);
    setProviders([...serviceConnectionManager.getAllProviders()]);
    setIsAuthorizing(false);

    const target = selectedAuthProvider;
    setSelectedAuthProvider(null);

    // Immediately trigger background indexing modal after approval
    setIndexingProvider(target);
  };

  const connectedCount = providers.filter((p) => p.isConnected).length;

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121316] text-[#191c1d] dark:text-[#e1e3e4] flex flex-col justify-between p-6 md:p-12 max-w-2xl mx-auto animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#e1e3e4] dark:border-[#2a2d36]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-[#e7e8e9] dark:hover:bg-[#252832] text-[#757684] transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <div>
            <h2 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4]">
              Connect Services On Demand
            </h2>
            <p className="text-xs text-[#757684]">
              Request Google OAuth permissions independently per service.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
          {connectedCount} Active
        </span>
      </div>

      {/* Service Cards Grid */}
      <div className="my-6 space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar pr-1">
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-xs flex items-center gap-2 border border-emerald-500/20">
          <span className="material-symbols-outlined text-lg shrink-0">verified_user</span>
          <span>
            <strong>Incremental Authorization:</strong> Tapping <strong>Connect</strong> launches a permission prompt asking ONLY for that specific service.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {providers.map((p) => (
            <div
              key={p.id}
              className={`p-4 rounded-[22px] border transition-all flex flex-col justify-between space-y-3 ${
                p.isConnectable
                  ? p.isConnected
                    ? 'bg-white dark:bg-[#1a1c22] border-emerald-500/60 shadow-xs'
                    : 'bg-white dark:bg-[#1a1c22] border-[#e1e3e4] dark:border-[#2a2d36]'
                  : 'bg-[#f3f4f5]/60 dark:bg-[#1a1c22]/40 border-[#e1e3e4]/50 dark:border-[#2a2d36]/50 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-2xl ${
                      p.isConnected
                        ? 'bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]'
                        : 'bg-[#f3f4f5] dark:bg-[#252832] text-[#757684]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px]">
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
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Connected
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#757684] bg-[#f3f4f5] dark:bg-[#252832] px-2.5 py-1 rounded-full shrink-0">
                    Not Connected
                  </span>
                )}
              </div>

              <p className="text-xs text-[#58627b] dark:text-[#bac3ff] leading-relaxed line-clamp-2">
                {p.description}
              </p>

              {/* Bottom Connect / Disconnect Action */}
              <div className="flex items-center justify-between pt-2 border-t border-[#f0f1f2] dark:border-[#2a2d36]">
                <span className="text-[11px] text-[#757684]">
                  {p.isConnected ? `Last synced ${p.lastSync}` : 'Sync disabled'}
                </span>

                {p.isConnectable ? (
                  <button
                    onClick={() => handleConnectClick(p)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                      p.isConnected
                        ? 'border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10'
                        : 'bg-[#24389c] text-white hover:bg-[#3f51b5]'
                    }`}
                  >
                    {p.isConnected ? 'Disconnect' : 'Connect'}
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-[#757684]">Disabled</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Sticky Action Footer */}
      <div className="pt-4 border-t border-[#e1e3e4] dark:border-[#2a2d36] space-y-2">
        <button
          onClick={onContinue}
          className="w-full py-4 px-6 rounded-full bg-[#24389c] text-white text-base font-semibold hover:bg-[#3f51b5] transition-all flex items-center justify-center gap-2 shadow-md"
        >
          <span>
            {connectedCount > 0 ? 'Continue to App' : 'Skip & Continue with Local Files'}
          </span>
          <span className="material-symbols-outlined text-xl">arrow_forward</span>
        </button>

        <p className="text-[11px] text-center text-[#757684]">
          Permissions are granular, read-only, and completely independent. Revoke anytime in Settings.
        </p>
      </div>

      {/* Modals */}
      <IncrementalAuthModal
        isOpen={selectedAuthProvider !== null}
        provider={selectedAuthProvider}
        onConfirm={handleAuthConfirm}
        onCancel={() => setSelectedAuthProvider(null)}
        isAuthorizing={isAuthorizing}
      />

      <ServiceIndexingModal
        isOpen={indexingProvider !== null}
        provider={indexingProvider}
        onClose={() => setIndexingProvider(null)}
      />
    </div>
  );
};
