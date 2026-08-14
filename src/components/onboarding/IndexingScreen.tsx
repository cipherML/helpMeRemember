import React, { useEffect, useState } from 'react';
import { indexingManager, IndexingCounters } from '../../services/IndexingManager';

interface IndexingScreenProps {
  onComplete: () => void;
}

export const IndexingScreen: React.FC<IndexingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [stageText, setStageText] = useState('Initializing indexer...');
  const [counters, setCounters] = useState<IndexingCounters>({
    pdfs: 0,
    images: 0,
    documents: 0,
    folders: 0,
    emails: 0,
    total: 0,
  });
  const [currentTip, setCurrentTip] = useState('Your files stay private.');

  useEffect(() => {
    // Start indexing job
    indexingManager.startIndexing();

    // Subscribe to progress updates
    const unsubscribe = indexingManager.subscribe((status) => {
      setProgress(status.progressPercentage);
      setStageText(status.currentStageText);
      setCounters(status.counters);
      setCurrentTip(status.currentTip);

      if (status.isComplete) {
        setTimeout(() => {
          onComplete();
        }, 800);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-[#121316] text-[#191c1d] dark:text-[#e1e3e4] flex flex-col justify-between p-6 md:p-12 max-w-lg mx-auto animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="text-center pt-4 space-y-1">
        <span className="text-xs font-semibold tracking-wider text-[#757684] uppercase">
          On-Device Local AI Indexing
        </span>
        <h2 className="text-2xl font-extrabold text-[#191c1d] dark:text-[#e1e3e4]">
          Indexing Digital Life...
        </h2>
      </div>

      {/* Main Progress Visualizer Card */}
      <div className="my-auto py-6 space-y-6">
        <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-8 shadow-xl border border-[#e1e3e4] dark:border-[#2a2d36] text-center space-y-6">
          {/* Animated Spinner Core */}
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-[#e7e8e9] dark:text-[#252832]"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-[#24389c] dark:text-[#bac3ff] transition-all duration-300 ease-out"
                strokeDasharray={`${progress}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute font-bold text-xl text-[#191c1d] dark:text-[#e1e3e4]">
              {progress}%
            </span>
          </div>

          {/* Current Stage Label */}
          <div className="space-y-1">
            <p className="font-semibold text-base text-[#191c1d] dark:text-[#e1e3e4] flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-[#24389c] dark:text-[#bac3ff] animate-spin text-lg">
                sync
              </span>
              {stageText}
            </p>
            <p className="text-xs text-[#757684]">
              Computing local vector embeddings for rapid search
            </p>
          </div>

          {/* Animated Material 3 Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-[#f3f4f5] dark:bg-[#252832] overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#24389c] to-[#3f51b5] dark:from-[#3f51b5] dark:to-[#bac3ff] rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Live Counters Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-xs font-bold text-[#191c1d] dark:text-[#e1e3e4] block">
                {counters.pdfs}
              </span>
              <span className="text-[10px] text-[#757684]">PDFs</span>
            </div>

            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-xs font-bold text-[#191c1d] dark:text-[#e1e3e4] block">
                {counters.images}
              </span>
              <span className="text-[10px] text-[#757684]">Images</span>
            </div>

            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-xs font-bold text-[#191c1d] dark:text-[#e1e3e4] block">
                {counters.documents}
              </span>
              <span className="text-[10px] text-[#757684]">Documents</span>
            </div>

            <div className="p-3 rounded-2xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-xs font-bold text-[#191c1d] dark:text-[#e1e3e4] block">
                {counters.folders}
              </span>
              <span className="text-[10px] text-[#757684]">Folders</span>
            </div>
          </div>
        </div>

        {/* Rotating Privacy Tip Card */}
        <div className="p-4 rounded-2xl bg-[#d5dffd] dark:bg-[#3f51b5]/20 border border-[#3f51b5]/30 flex items-center gap-3 animate-in fade-in">
          <div className="p-2 rounded-xl bg-[#24389c] text-white shrink-0">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
          </div>
          <p className="text-xs font-medium text-[#24389c] dark:text-[#bac3ff] leading-snug">
            "{currentTip}"
          </p>
        </div>
      </div>

      <div className="pb-4 text-center">
        <span className="text-xs text-[#757684]">
          Indexing continues seamlessly in the background if app is minimized.
        </span>
      </div>
    </div>
  );
};
