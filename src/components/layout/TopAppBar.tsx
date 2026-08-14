import React from 'react';
import { useApp } from '../../context/AppContext';

export const TopAppBar: React.FC = () => {
  const { 
    currentScreen, 
    navigateTo, 
    themeMode, 
    toggleTheme, 
    setPermissionsModalOpen,
    permissions 
  } = useApp();

  const missingPermissionsCount = permissions.filter(p => !p.granted).length;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#f8f9fa]/90 dark:bg-[#121316]/90 backdrop-blur-md transition-colors duration-200">
      <div className="max-w-[800px] mx-auto px-5 h-14 flex items-center justify-between">
        {/* Memory Logo & Home Click */}
        <button 
          onClick={() => navigateTo('home')}
          className="flex items-center gap-2.5 group active:scale-95 transition-transform"
          title="Go to Home"
        >
          <div className="w-9 h-9 rounded-full bg-[#3f51b5]/10 dark:bg-[#3f51b5]/20 flex items-center justify-center text-[#24389c] dark:text-[#bac3ff] group-hover:bg-[#3f51b5]/20 transition-colors">
            <span className="material-symbols-outlined text-[22px]">memory</span>
          </div>
          <span className="font-semibold text-xl tracking-tight text-[#24389c] dark:text-[#bac3ff]">
            Remember
          </span>
        </button>

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          {/* Permissions Status Trigger */}
          <button
            onClick={() => setPermissionsModalOpen(true)}
            className="relative p-2 rounded-full text-[#454652] dark:text-[#c5c5d4] hover:bg-[#e7e8e9] dark:hover:bg-[#252832] transition-colors active:scale-95"
            title="App Permissions"
          >
            <span className="material-symbols-outlined text-[22px]">verified_user</span>
            {missingPermissionsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[#f8f9fa] dark:ring-[#121316]"></span>
            )}
          </button>

          {/* Theme Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-[#454652] dark:text-[#c5c5d4] hover:bg-[#e7e8e9] dark:hover:bg-[#252832] transition-colors active:scale-95"
            title={`Switch to ${themeMode === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {themeMode === 'light' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {/* Account Profile Icon */}
          <button
            onClick={() => navigateTo('settings')}
            className="p-2 rounded-full text-[#24389c] dark:text-[#bac3ff] hover:bg-[#e7e8e9] dark:hover:bg-[#252832] transition-colors active:scale-95"
            title="Account & Settings"
          >
            <span className="material-symbols-outlined text-[24px]">account_circle</span>
          </button>
        </div>
      </div>
    </header>
  );
};
