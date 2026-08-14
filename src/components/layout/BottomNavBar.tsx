import React from 'react';
import { useApp, ScreenType } from '../../context/AppContext';

export const BottomNavBar: React.FC = () => {
  const { currentScreen, navigateTo } = useApp();

  const navItems: { id: ScreenType; label: string; icon: string }[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'timeline', label: 'Timeline', icon: 'history' },
    { id: 'collections', label: 'Collections', icon: 'folder_open' },
    { id: 'settings', label: 'Settings', icon: 'settings' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#edeeef] dark:bg-[#1a1c22] border-t border-[#c5c5d4]/30 dark:border-[#2a2d36] px-4 py-2 flex justify-around items-center md:hidden transition-colors duration-200">
      {navItems.map(item => {
        const isActive = currentScreen === item.id || (currentScreen === 'search' && item.id === 'home');
        return (
          <button
            key={item.id}
            onClick={() => navigateTo(item.id)}
            className={`flex flex-col items-center justify-center transition-all duration-150 py-1 px-4 rounded-full active:scale-90 ${
              isActive 
                ? 'bg-[#d5dffd] dark:bg-[#3f51b5]/40 text-[#24389c] dark:text-[#bac3ff]' 
                : 'text-[#454652] dark:text-[#9ea0ad] hover:text-[#24389c] dark:hover:text-[#bac3ff]'
            }`}
          >
            <span 
              className={`material-symbols-outlined text-[24px] ${isActive ? 'filled' : ''}`}
            >
              {item.icon}
            </span>
            <span className="text-[11px] font-medium mt-0.5 tracking-tight">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
