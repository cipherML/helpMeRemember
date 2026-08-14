import React from 'react';
import { useApp } from '../../context/AppContext';

export const PermissionsModal: React.FC = () => {
  const { 
    isPermissionsModalOpen, 
    setPermissionsModalOpen, 
    permissions, 
    togglePermission 
  } = useApp();

  if (!isPermissionsModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 max-w-md w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#3f51b5]/10 flex items-center justify-center text-[#24389c] dark:text-[#bac3ff]">
              <span className="material-symbols-outlined text-lg">verified_user</span>
            </div>
            <h3 className="font-semibold text-lg text-[#191c1d] dark:text-[#e1e3e4]">
              App Access & Permissions
            </h3>
          </div>
          <button 
            onClick={() => setPermissionsModalOpen(false)}
            className="p-1 rounded-full hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-[#757684]"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <p className="text-xs text-[#757684] leading-relaxed">
          Remember indexes your local storage and connected cloud accounts locally on your device to enable instant, privacy-first personal search.
        </p>

        {/* Permissions Toggles List */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar pr-1">
          {permissions.map((perm) => (
            <div 
              key={perm.id}
              className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white dark:bg-[#1a1c22] text-[#24389c] dark:text-[#bac3ff] shadow-xs mt-0.5">
                  <span className="material-symbols-outlined text-[20px]">{perm.iconName}</span>
                </div>
                <div>
                  <div className="font-medium text-sm text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-1.5">
                    {perm.name}
                    {perm.required && (
                      <span className="text-[10px] font-semibold bg-[#d5dffd] dark:bg-[#3f51b5]/40 text-[#24389c] dark:text-[#bac3ff] px-1.5 py-0.5 rounded-md">
                        Required
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#757684] mt-0.5 line-clamp-2">
                    {perm.description}
                  </p>
                </div>
              </div>

              <button
                onClick={() => togglePermission(perm.id)}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors duration-200 shrink-0 ${
                  perm.granted ? 'bg-[#24389c]' : 'bg-[#c5c5d4] dark:bg-[#454652]'
                }`}
              >
                <div 
                  className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                    perm.granted ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Done Action */}
        <button
          onClick={() => setPermissionsModalOpen(false)}
          className="w-full py-3 rounded-full bg-[#24389c] text-white text-sm font-semibold hover:bg-[#3f51b5] transition-colors"
        >
          Save & Apply
        </button>
      </div>
    </div>
  );
};
