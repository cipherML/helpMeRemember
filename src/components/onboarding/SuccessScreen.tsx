import React from 'react';
import { indexingManager } from '../../services/IndexingManager';

interface SuccessScreenProps {
  onStartSearching: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ onStartSearching }) => {
  const summary = indexingManager.getFinalSummary();

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121316] text-[#191c1d] dark:text-[#e1e3e4] flex flex-col justify-between p-6 md:p-12 max-w-lg mx-auto animate-in fade-in duration-300">
      <div className="h-4" />

      {/* Main Celebration Box */}
      <div className="my-auto py-6 space-y-6 text-center">
        {/* Animated Checkmark Badge */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping duration-1000" />
          <div className="relative z-10 w-24 h-24 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xl shadow-emerald-600/30">
            <span className="material-symbols-outlined text-[52px]">check_circle</span>
          </div>
        </div>

        {/* Headings */}
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-[#191c1d] dark:text-[#e1e3e4]">
            Your digital life is ready.
          </h2>
          <p className="text-sm text-[#58627b] dark:text-[#bac3ff] max-w-xs mx-auto leading-relaxed">
            All connected sources have been indexed locally and are ready for instant search.
          </p>
        </div>

        {/* Indexed Summary Metrics Card */}
        <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 shadow-xl border border-[#e1e3e4] dark:border-[#2a2d36] text-left space-y-4">
          <div className="text-xs font-bold text-[#757684] uppercase tracking-wider border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-2">
            Indexing Summary Report
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <span className="material-symbols-outlined text-lg">folder_open</span>
              </div>
              <div>
                <span className="text-base font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {summary.filesCount.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#757684]">Files</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center gap-3">
              <div className="p-2 rounded-xl bg-red-500/10 text-red-500">
                <span className="material-symbols-outlined text-lg">mail</span>
              </div>
              <div>
                <span className="text-base font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {summary.emailsCount.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#757684]">Emails</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <span className="material-symbols-outlined text-lg">receipt_long</span>
              </div>
              <div>
                <span className="text-base font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {summary.receiptsCount.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#757684]">Receipts</span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36] flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <span className="material-symbols-outlined text-lg">flight_takeoff</span>
              </div>
              <div>
                <span className="text-base font-extrabold text-[#191c1d] dark:text-[#e1e3e4] block">
                  {summary.travelDocsCount.toLocaleString()}
                </span>
                <span className="text-[11px] text-[#757684]">Travel Docs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pb-4 space-y-2">
        <button
          onClick={onStartSearching}
          className="w-full py-4 px-6 rounded-full bg-[#24389c] text-white text-base font-semibold hover:bg-[#3f51b5] transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.99]"
        >
          <span>Start Searching</span>
          <span className="material-symbols-outlined text-xl">search</span>
        </button>
      </div>
    </div>
  );
};
