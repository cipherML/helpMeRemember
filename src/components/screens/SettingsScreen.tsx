import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { serviceConnectionManager, IPluginProvider } from '../../services/ServiceConnectionManager';
import { privacyManager, PrivacyMetrics } from '../../services/PrivacyManager';
import { securityManager, SecurityStatus } from '../../services/SecurityManager';
import { logoutManager } from '../../services/LogoutManager';

import { ConnectedServicesSection } from '../settings/ConnectedServicesSection';
import { PrivacyDashboardSection } from '../settings/PrivacyDashboardSection';
import { SecuritySection } from '../settings/SecuritySection';

import { DisconnectModal } from '../settings/DisconnectModal';
import { DeleteIndexModal } from '../settings/DeleteIndexModal';
import { LogoutModal } from '../settings/LogoutModal';
import { IncrementalAuthModal } from '../modals/IncrementalAuthModal';
import { ServiceIndexingModal } from '../modals/ServiceIndexingModal';

export type SettingsTab = 'services' | 'privacy' | 'security';

export const SettingsScreen: React.FC = () => {
  const {
    userProfile,
    restartOnboarding,
    setPermissionsModalOpen,
    themeMode,
    toggleTheme,
    logout: appLogout,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>('services');

  // Managers State
  const [providers, setProviders] = useState<IPluginProvider[]>(() =>
    serviceConnectionManager.getAllProviders()
  );
  const [privacyMetrics, setPrivacyMetrics] = useState<PrivacyMetrics>(() =>
    privacyManager.getMetrics()
  );
  const [securityStatus] = useState<SecurityStatus>(() =>
    securityManager.getSecurityStatus()
  );

  // Modal States
  const [targetDisconnectService, setTargetDisconnectService] = useState<IPluginProvider | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);

  const [selectedAuthProvider, setSelectedAuthProvider] = useState<IPluginProvider | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const [indexingProvider, setIndexingProvider] = useState<IPluginProvider | null>(null);

  const [isDeleteIndexModalOpen, setIsDeleteIndexModalOpen] = useState(false);
  const [isDeletingIndex, setIsDeletingIndex] = useState(false);

  const [isDisconnectAllModalOpen, setIsDisconnectAllModalOpen] = useState(false);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [syncingProviderId, setSyncingProviderId] = useState<string | null>(null);

  // Handlers
  const handleConnectClick = (provider: IPluginProvider) => {
    setAuthError(null);
    setSelectedAuthProvider(provider);
  };

  const handleAuthConfirm = async () => {
    if (!selectedAuthProvider) return;
    setIsAuthorizing(true);
    setAuthError(null);

    try {
      await serviceConnectionManager.authenticateService(selectedAuthProvider.id);
      setProviders([...serviceConnectionManager.getAllProviders()]);
      setPrivacyMetrics(privacyManager.getMetrics());
      const target = selectedAuthProvider;
      setSelectedAuthProvider(null);

      // Immediately trigger background indexing progress modal
      setIndexingProvider(target);
    } catch (err: any) {
      console.warn('Authorization error:', err);
      setAuthError(err.message || 'Authorization could not be completed. Please try again.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  const handleSyncClick = async (provider: IPluginProvider) => {
    setSyncingProviderId(provider.id);
    try {
      await provider.sync();
      setProviders([...serviceConnectionManager.getAllProviders()]);
      setPrivacyMetrics(privacyManager.getMetrics());
    } catch (err: any) {
      console.error('Manual sync error:', err);
      setAuthError(err.message || 'Synchronization failed.');
    } finally {
      setSyncingProviderId(null);
    }
  };

  const handleDisconnectConfirm = async () => {
    if (!targetDisconnectService) return;
    setIsDisconnecting(true);

    await serviceConnectionManager.disconnectService(targetDisconnectService.id);

    setProviders([...serviceConnectionManager.getAllProviders()]);
    setPrivacyMetrics(privacyManager.getMetrics());
    setIsDisconnecting(false);
    setTargetDisconnectService(null);
  };

  const handleDeleteIndexConfirm = async () => {
    setIsDeletingIndex(true);
    await privacyManager.deleteLocalIndex();
    setPrivacyMetrics(privacyManager.getMetrics());
    setIsDeletingIndex(false);
    setIsDeleteIndexModalOpen(false);
  };

  const handleDisconnectAllConfirm = async () => {
    setIsDisconnecting(true);
    await privacyManager.disconnectAllServices();
    setProviders([...serviceConnectionManager.getAllProviders()]);
    setPrivacyMetrics(privacyManager.getMetrics());
    setIsDisconnecting(false);
    setIsDisconnectAllModalOpen(false);
  };

  const handleLogoutConfirm = async () => {
    setIsLoggingOut(true);
    await logoutManager.performLogout();
    setIsLoggingOut(false);
    setIsLogoutModalOpen(false);
    await appLogout();
  };

  return (
    <div className="flex-1 w-full max-w-[800px] mx-auto px-5 pt-4 pb-28 md:pb-16 space-y-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#191c1d] dark:text-[#e1e3e4] mb-1">
          Settings & Account
        </h2>
        <p className="text-xs sm:text-sm text-[#757684]">
          Manage connected digital data sources, Google session, privacy, and security.
        </p>
      </div>

      {/* User Profile Card Header */}
      <section className="p-6 rounded-[28px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e1e3e4] dark:border-[#2a2d36]">
          <div className="flex items-center gap-3.5">
            <img
              src={
                userProfile?.avatarUrl ||
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
              }
              alt="User Avatar"
              className="w-13 h-13 rounded-full object-cover border-2 border-[#24389c] dark:border-[#bac3ff] shadow-xs"
            />
            <div>
              <div className="font-extrabold text-lg text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-2">
                {userProfile?.name || 'Google Account'}
                <span className="text-[10px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Google Connected
                </span>
              </div>
              <div className="text-xs text-[#757684] mt-0.5">
                {userProfile?.email || 'Connected Google Account'}
              </div>
            </div>
          </div>

          <button
            onClick={restartOnboarding}
            className="py-2.5 px-4 rounded-full border border-[#c5c5d4] dark:border-[#2a2d36] text-xs font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors self-start sm:self-center"
          >
            Re-run Setup Wizard
          </button>
        </div>

        <div className="text-xs text-[#757684] flex items-center justify-between pt-0.5">
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">
              lock
            </span>
            Google OAuth 2.0 Token Saved Securely
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium hidden sm:inline">
            Auto-restored on App Launch
          </span>
        </div>
      </section>

      {/* Material Design 3 Navigation Tabs */}
      <div className="flex bg-[#f0f1f2] dark:bg-[#1f222a] p-1.5 rounded-full gap-1 border border-[#e1e3e4] dark:border-[#2a2d36]">
        <button
          onClick={() => setActiveTab('services')}
          className={`flex-1 py-2.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'services'
              ? 'bg-white dark:bg-[#1a1c22] text-[#24389c] dark:text-[#bac3ff] shadow-sm'
              : 'text-[#757684] hover:text-[#191c1d] dark:hover:text-[#e1e3e4]'
          }`}
        >
          <span className="material-symbols-outlined text-base">apps</span>
          Connected Services
        </button>

        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex-1 py-2.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'privacy'
              ? 'bg-white dark:bg-[#1a1c22] text-[#24389c] dark:text-[#bac3ff] shadow-sm'
              : 'text-[#757684] hover:text-[#191c1d] dark:hover:text-[#e1e3e4]'
          }`}
        >
          <span className="material-symbols-outlined text-base">security</span>
          Privacy Dashboard
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex-1 py-2.5 px-3 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'security'
              ? 'bg-white dark:bg-[#1a1c22] text-[#24389c] dark:text-[#bac3ff] shadow-sm'
              : 'text-[#757684] hover:text-[#191c1d] dark:hover:text-[#e1e3e4]'
          }`}
        >
          <span className="material-symbols-outlined text-base">verified_user</span>
          Security & Device
        </button>
      </div>

      {/* Auth Error Notification Banner */}
      {authError && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base shrink-0">error</span>
            <span>{authError}</span>
          </div>
          <button
            onClick={() => setAuthError(null)}
            className="p-1 rounded-full hover:bg-red-500/10 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      )}

      {/* Tab Content Display */}
      {activeTab === 'services' && (
        <ConnectedServicesSection
          providers={providers}
          onDisconnectClick={(provider) => setTargetDisconnectService(provider)}
          onConnectClick={handleConnectClick}
          onSyncClick={handleSyncClick}
          syncingProviderId={syncingProviderId}
        />
      )}

      {activeTab === 'privacy' && (
        <PrivacyDashboardSection
          metrics={privacyMetrics}
          providers={providers}
          onDeleteIndexClick={() => setIsDeleteIndexModalOpen(true)}
          onDisconnectAllClick={() => setIsDisconnectAllModalOpen(true)}
        />
      )}

      {activeTab === 'security' && (
        <SecuritySection
          securityStatus={securityStatus}
          onManagePermissionsClick={() => setPermissionsModalOpen(true)}
        />
      )}

      {/* Preferences Section */}
      <section className="bg-white dark:bg-[#1a1c22] rounded-[28px] p-6 border border-[#e1e3e4] dark:border-[#2a2d36] space-y-4">
        <h3 className="text-sm font-bold text-[#191c1d] dark:text-[#e1e3e4] uppercase tracking-wider text-[#757684]">
          Preferences & Diagnostics
        </h3>

        <div className="flex items-center justify-between py-2 border-b border-[#e1e3e4] dark:border-[#2a2d36]">
          <div>
            <div className="font-semibold text-sm text-[#191c1d] dark:text-[#e1e3e4]">Dark Theme Mode</div>
            <div className="text-xs text-[#757684]">Toggle dark visual appearance for AMOLED screens</div>
          </div>
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-full bg-[#f3f4f5] dark:bg-[#252832] text-[#24389c] dark:text-[#bac3ff] hover:scale-105 transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">
              {themeMode === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-[#e1e3e4] dark:border-[#2a2d36]">
          <div>
            <div className="font-semibold text-sm text-[#191c1d] dark:text-[#e1e3e4]">Offline Local Search</div>
            <div className="text-xs text-[#757684]">Keep AI vector database in device local memory</div>
          </div>
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Active
          </span>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="font-semibold text-sm text-[#191c1d] dark:text-[#e1e3e4]">Remember Build</div>
            <div className="text-xs text-[#757684]">v1.0.4 • Material You Android Release</div>
          </div>
          <span className="text-xs font-medium text-[#757684]">
            2026.08
          </span>
        </div>
      </section>

      {/* Red Outlined Logout Button at Bottom of Settings */}
      <section className="pt-4 pb-2">
        <button
          onClick={() => setIsLogoutModalOpen(true)}
          className="w-full py-4 px-6 rounded-full border-2 border-red-500 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-all font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
        >
          <span className="material-symbols-outlined text-xl">logout</span>
          <span>Logout of Remember</span>
        </button>
        <p className="text-[11px] text-center text-[#757684] mt-2">
          Logging out clears local search indexes and OAuth tokens. Cloud files remain untouched.
        </p>
      </section>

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

      <DisconnectModal
        isOpen={targetDisconnectService !== null}
        serviceName={targetDisconnectService?.name || ''}
        onConfirm={handleDisconnectConfirm}
        onCancel={() => setTargetDisconnectService(null)}
        isDisconnecting={isDisconnecting}
      />

      <DeleteIndexModal
        isOpen={isDeleteIndexModalOpen}
        onConfirm={handleDeleteIndexConfirm}
        onCancel={() => setIsDeleteIndexModalOpen(false)}
        isDeleting={isDeletingIndex}
      />

      <DisconnectModal
        isOpen={isDisconnectAllModalOpen}
        serviceName="All Services & Local Search Index"
        onConfirm={handleDisconnectAllConfirm}
        onCancel={() => setIsDisconnectAllModalOpen(false)}
        isDisconnecting={isDisconnecting}
      />

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setIsLogoutModalOpen(false)}
        isLoggingOut={isLoggingOut}
      />
    </div>
  );
};
