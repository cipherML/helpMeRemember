import React from 'react';
import { SecurityStatus } from '../../services/SecurityManager';

interface SecuritySectionProps {
  securityStatus: SecurityStatus;
  onManagePermissionsClick: () => void;
}

export const SecuritySection: React.FC<SecuritySectionProps> = ({
  securityStatus,
  onManagePermissionsClick,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h3 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4]">
          Security & Device Status
        </h3>
        <p className="text-xs text-[#757684]">
          Inspect session security, device token validity, and granted permissions.
        </p>
      </div>

      {/* Security Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Device & Session Info Card */}
        <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
            <div>
              <div className="font-bold text-sm text-[#191c1d] dark:text-[#e1e3e4]">
                Google Session Status
              </div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                {securityStatus.googleAccountSession}
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs text-[#58627b] dark:text-[#bac3ff] border-t border-[#f0f1f2] dark:border-[#2a2d36] pt-3">
            <div className="flex justify-between">
              <span>Last Login:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {securityStatus.lastLogin}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Current Device:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {securityStatus.currentDevice}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Auth Method:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {securityStatus.authStatus}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Last Background Sync:</span>
              <strong className="text-[#191c1d] dark:text-[#e1e3e4]">
                {securityStatus.lastSync}
              </strong>
            </div>
          </div>
        </div>

        {/* Permissions & Scopes Audit Card */}
        <div className="p-5 rounded-[24px] bg-white dark:bg-[#1a1c22] border border-[#e1e3e4] dark:border-[#2a2d36] shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
                <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
              </div>
              <div>
                <div className="font-bold text-sm text-[#191c1d] dark:text-[#e1e3e4]">
                  Permission Scopes
                </div>
                <div className="text-xs text-[#757684]">
                  {securityStatus.permissionStatus}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#58627b] dark:text-[#bac3ff] leading-relaxed">
              Remember holds zero write permissions. You can review or adjust granular system permissions anytime.
            </p>
          </div>

          <button
            onClick={onManagePermissionsClick}
            className="w-full py-3 px-4 rounded-full bg-[#24389c] text-white text-xs font-semibold hover:bg-[#3f51b5] transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-base">tune</span>
            <span>Manage System Permissions</span>
          </button>
        </div>
      </div>
    </div>
  );
};
