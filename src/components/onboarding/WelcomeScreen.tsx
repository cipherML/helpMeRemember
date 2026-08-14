import React, { useState } from 'react';

interface WelcomeScreenProps {
  onContinueGoogle: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onContinueGoogle }) => {
  const [showLearnMoreModal, setShowLearnMoreModal] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121316] text-[#191c1d] dark:text-[#e1e3e4] flex flex-col justify-between p-6 md:p-12 max-w-lg mx-auto animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex justify-between items-center pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#24389c] text-white flex items-center justify-center shadow-xs">
            <span className="material-symbols-outlined text-[20px]">search_hands_free</span>
          </div>
          <span className="font-bold text-lg text-[#191c1d] dark:text-[#e1e3e4]">
            Remember
          </span>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff]">
          AI Engine
        </span>
      </div>

      {/* Hero Content Section */}
      <div className="my-auto py-8 space-y-6 text-center">
        {/* Large Services Connection Illustration */}
        <div className="relative mx-auto w-64 h-64 flex items-center justify-center">
          {/* Outer glowing ring */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#3f51b5]/10 via-[#24389c]/5 to-emerald-500/10 dark:from-[#3f51b5]/20 dark:to-emerald-400/20 animate-spin-slow" />
          
          {/* Central Search Node */}
          <div className="relative z-10 w-24 h-24 rounded-full bg-white dark:bg-[#1a1c22] shadow-xl border-2 border-[#24389c] dark:border-[#bac3ff] flex items-center justify-center">
            <span className="material-symbols-outlined text-[#24389c] dark:text-[#bac3ff] text-[40px]">
              auto_awesome
            </span>
          </div>

          {/* Floating Service Satellites */}
          {/* Drive */}
          <div className="absolute top-2 left-6 p-3 rounded-2xl bg-white dark:bg-[#252832] shadow-md border border-[#e1e3e4] dark:border-[#2a2d36] flex items-center gap-1.5 text-blue-600 dark:text-blue-400 animate-bounce duration-1000">
            <span className="material-symbols-outlined text-xl">folder_open</span>
            <span className="text-[11px] font-bold text-[#191c1d] dark:text-[#e1e3e4]">Drive</span>
          </div>

          {/* Gmail */}
          <div className="absolute top-4 right-4 p-3 rounded-2xl bg-white dark:bg-[#252832] shadow-md border border-[#e1e3e4] dark:border-[#2a2d36] flex items-center gap-1.5 text-red-500 animate-bounce duration-700">
            <span className="material-symbols-outlined text-xl">mail</span>
            <span className="text-[11px] font-bold text-[#191c1d] dark:text-[#e1e3e4]">Gmail</span>
          </div>

          {/* Photos */}
          <div className="absolute bottom-6 left-4 p-3 rounded-2xl bg-white dark:bg-[#252832] shadow-md border border-[#e1e3e4] dark:border-[#2a2d36] flex items-center gap-1.5 text-amber-500 animate-bounce duration-900">
            <span className="material-symbols-outlined text-xl">photo_library</span>
            <span className="text-[11px] font-bold text-[#191c1d] dark:text-[#e1e3e4]">Photos</span>
          </div>

          {/* Calendar */}
          <div className="absolute bottom-4 right-6 p-3 rounded-2xl bg-white dark:bg-[#252832] shadow-md border border-[#e1e3e4] dark:border-[#2a2d36] flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 animate-bounce duration-1100">
            <span className="material-symbols-outlined text-xl">calendar_month</span>
            <span className="text-[11px] font-bold text-[#191c1d] dark:text-[#e1e3e4]">Calendar</span>
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-3">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#191c1d] dark:text-[#e1e3e4]">
            Remember Everything.
          </h2>
          <p className="text-sm sm:text-base text-[#58627b] dark:text-[#bac3ff] max-w-sm mx-auto leading-relaxed">
            Search your digital life from one place.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pb-4">
        <button
          onClick={onContinueGoogle}
          className="w-full py-4 px-6 rounded-full bg-[#24389c] text-white text-base font-semibold hover:bg-[#3f51b5] transition-all flex items-center justify-center gap-3 shadow-md hover:shadow-lg active:scale-[0.99]"
        >
          {/* Google Icon SVG */}
          <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Continue with Google
        </button>

        <button
          onClick={() => setShowLearnMoreModal(true)}
          className="w-full py-3.5 px-6 rounded-full border border-[#c5c5d4] dark:border-[#2a2d36] text-sm font-semibold text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
        >
          Learn More
        </button>
      </div>

      {/* Learn More Modal */}
      {showLearnMoreModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 max-w-sm w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-[#191c1d] dark:text-[#e1e3e4]">
                How Remember Works
              </h3>
              <button 
                onClick={() => setShowLearnMoreModal(false)}
                className="p-1 rounded-full hover:bg-[#f3f4f5] text-[#757684]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#454652] dark:text-[#c5c5d4] leading-relaxed">
              <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832]">
                <strong className="block font-semibold text-[#191c1d] dark:text-[#e1e3e4] mb-0.5">
                  1. Connect Accounts
                </strong>
                Link your Google Drive, Gmail, Photos, and Calendar with read-only permissions.
              </div>

              <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832]">
                <strong className="block font-semibold text-[#191c1d] dark:text-[#e1e3e4] mb-0.5">
                  2. Local AI Indexing
                </strong>
                Remember indexes metadata on your device so searches return results in milliseconds.
              </div>

              <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832]">
                <strong className="block font-semibold text-[#191c1d] dark:text-[#e1e3e4] mb-0.5">
                  3. Total Privacy
                </strong>
                Your personal files remain private and encrypted. Disconnect any source whenever you wish.
              </div>
            </div>

            <button
              onClick={() => {
                setShowLearnMoreModal(false);
                onContinueGoogle();
              }}
              className="w-full py-3 rounded-full bg-[#24389c] text-white text-xs font-semibold hover:bg-[#3f51b5]"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
