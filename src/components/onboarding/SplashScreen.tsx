import React, { useEffect } from 'react';

interface SplashScreenProps {
  onNext: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onNext }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onNext();
    }, 2200);

    return () => clearTimeout(timer);
  }, [onNext]);

  return (
    <div 
      onClick={onNext}
      className="fixed inset-0 z-50 bg-[#f8f9fa] dark:bg-[#121316] flex flex-col items-center justify-between p-8 text-center cursor-pointer select-none animate-in fade-in duration-300"
    >
      {/* Top spacer */}
      <div className="h-10" />

      {/* Main Branding Logo & Tagline */}
      <div className="flex flex-col items-center gap-6 animate-in zoom-in-95 duration-500">
        {/* Material 3 App Icon */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-28 h-28 rounded-[36px] bg-[#3f51b5]/15 dark:bg-[#3f51b5]/25 animate-pulse" />
          <div className="relative w-24 h-24 rounded-[32px] bg-gradient-to-br from-[#24389c] to-[#3f51b5] text-white flex items-center justify-center shadow-xl shadow-[#24389c]/20">
            <span className="material-symbols-outlined text-[48px]">search_hands_free</span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#191c1d] dark:text-[#e1e3e4]">
            Remember
          </h1>
          <p className="text-base font-medium text-[#58627b] dark:text-[#bac3ff]">
            Search your digital life.
          </p>
        </div>
      </div>

      {/* Footer loading indicator & skip hint */}
      <div className="flex flex-col items-center gap-3 pb-6">
        <div className="w-12 h-1 rounded-full bg-[#d5dffd] dark:bg-[#252832] overflow-hidden">
          <div className="w-full h-full bg-[#24389c] dark:bg-[#bac3ff] animate-pulse" />
        </div>
        <span className="text-xs text-[#757684]">
          Tap anywhere to continue
        </span>
      </div>
    </div>
  );
};
