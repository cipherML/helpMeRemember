import React from 'react';
import { useApp, ScreenType } from '../../context/AppContext';

export const SideNavBar: React.FC = () => {
  const { currentScreen, navigateTo } = useApp();

  const navItems: { id: ScreenType; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'timeline', label: 'Timeline', icon: 'history' },
    { id: 'collections', label: 'Collections', icon: 'folder_open' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  return (
    <aside className="hidden md:flex flex-col fixed top-14 left-0 w-60 h-[calc(100vh-3.5rem)] bg-[#f8f9fa] dark:bg-[#121316] border-r border-[#e1e3e4] dark:border-[#2a2d36] p-4 z-30 transition-colors">
      <div className="flex-1 space-y-1.5 mt-2">
        {navItems.map(item => {
          const isActive = currentScreen === item.id || (currentScreen === 'search' && item.id === 'home');
          return (
            <button
              key={item.id}
              onClick={() => navigateTo(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-full font-medium text-sm transition-all ${
                isActive
                  ? 'bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]'
                  : 'text-[#454652] dark:text-[#9ea0ad] hover:bg-[#f3f4f5] dark:hover:bg-[#1a1c22] hover:text-[#191c1d] dark:hover:text-[#e1e3e4]'
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] ${isActive ? 'filled' : ''}`}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Footer info in sidebar */}
      <div className="p-4 rounded-2xl bg-[#f3f4f5] dark:bg-[#1a1c22] border border-[#e1e3e4]/60 dark:border-[#2a2d36] text-xs text-[#757684]">
        <div className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] mb-1 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm text-[#24389c] dark:text-[#bac3ff]">auto_awesome</span>
          AI Indexing Active
        </div>
        <p className="leading-relaxed">7 Sources Connected • 2,490 Records local vector indexed</p>
      </div>
    </aside>
  );
};
