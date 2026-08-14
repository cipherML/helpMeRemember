import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export const VoiceSearchModal: React.FC = () => {
  const { isVoiceModalOpen, setVoiceModalOpen, executeSearch } = useApp();
  const [transcript, setTranscript] = useState('Listening for your search...');
  const [isListening, setIsListening] = useState(true);

  useEffect(() => {
    if (!isVoiceModalOpen) {
      setTranscript('Listening for your search...');
      setIsListening(true);
      return;
    }

    // Simulate real-time speech transcription
    const timer1 = setTimeout(() => {
      setTranscript('Goa trip flight tickets...');
    }, 1500);

    const timer2 = setTimeout(() => {
      setTranscript('Goa Trip');
      setIsListening(false);
    }, 3200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [isVoiceModalOpen]);

  if (!isVoiceModalOpen) return null;

  const handleConfirm = () => {
    executeSearch('Goa Trip');
    setVoiceModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-8 max-w-sm w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] text-center space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <span className="text-xs font-semibold tracking-wider text-[#757684] uppercase">
            Voice Search
          </span>
          <button 
            onClick={() => setVoiceModalOpen(false)}
            className="p-1.5 rounded-full hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-[#757684]"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Pulsing Mic Visualizer */}
        <div className="relative flex items-center justify-center py-4">
          {isListening && (
            <>
              <div className="absolute w-28 h-28 rounded-full bg-[#3f51b5]/20 animate-ping"></div>
              <div className="absolute w-20 h-20 rounded-full bg-[#3f51b5]/30 animate-pulse"></div>
            </>
          )}
          <div className="relative z-10 w-16 h-16 rounded-full bg-[#24389c] text-white flex items-center justify-center shadow-lg">
            <span className="material-symbols-outlined text-[32px]">mic</span>
          </div>
        </div>

        {/* Live Transcription Box */}
        <div className="bg-[#f3f4f5] dark:bg-[#252832] p-4 rounded-2xl min-h-[70px] flex items-center justify-center">
          <p className="font-medium text-lg text-[#191c1d] dark:text-[#e1e3e4] transition-all">
            "{transcript}"
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              setTranscript('Listening for your search...');
              setIsListening(true);
            }}
            className="flex-1 py-3 px-4 rounded-full border border-[#c5c5d4] dark:border-[#2a2d36] text-sm font-medium text-[#454652] dark:text-[#c5c5d4] hover:bg-[#f3f4f5] dark:hover:bg-[#252832] transition-colors"
          >
            Try Again
          </button>
          
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 px-4 rounded-full bg-[#24389c] text-white text-sm font-medium hover:bg-[#3f51b5] transition-colors shadow-sm"
          >
            Search
          </button>
        </div>
      </div>
    </div>
  );
};
