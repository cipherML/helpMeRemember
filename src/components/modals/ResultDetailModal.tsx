import React from 'react';
import { useApp } from '../../context/AppContext';
import { SourceIcon } from '../common/SourceIcon';

export const ResultDetailModal: React.FC = () => {
  const { selectedResultItem, closeResultDetail } = useApp();

  if (!selectedResultItem) return null;

  const item = selectedResultItem;
  const meta = item.metadata;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#1a1c22] rounded-[32px] p-6 max-w-lg w-full shadow-2xl border border-[#e1e3e4] dark:border-[#2a2d36] space-y-5 max-h-[90vh] overflow-y-auto no-scrollbar">
        {/* Header Bar */}
        <div className="flex justify-between items-center border-b border-[#e1e3e4] dark:border-[#2a2d36] pb-3">
          <SourceIcon source={item.source} size={22} showLabel={true} />
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#757684]">{item.date}</span>
            <button 
              onClick={closeResultDetail}
              className="p-1 rounded-full hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-[#757684]"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4] leading-snug">
          {item.title}
        </h2>

        {/* Photo Image Banner if photos category */}
        {meta?.imageUrl && (
          <div className="rounded-2xl overflow-hidden h-48 bg-[#f3f4f5] border border-[#e1e3e4] dark:border-[#2a2d36]">
            <img 
              src={meta.imageUrl} 
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Metadata Key Specs Pills */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          {meta?.sender && (
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-[#757684] block font-medium">Sender</span>
              <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] truncate block">
                {meta.sender}
              </span>
            </div>
          )}
          {meta?.bookingRef && (
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-[#757684] block font-medium">Reference ID</span>
              <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] block">
                {meta.bookingRef}
              </span>
            </div>
          )}
          {meta?.price && (
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-[#757684] block font-medium">Amount</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">
                {meta.price}
              </span>
            </div>
          )}
          {meta?.fileSize && (
            <div className="p-2.5 rounded-xl bg-[#f8f9fa] dark:bg-[#252832] border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
              <span className="text-[#757684] block font-medium">File Size</span>
              <span className="font-semibold text-[#191c1d] dark:text-[#e1e3e4] block">
                {meta.fileSize}
              </span>
            </div>
          )}
        </div>

        {/* Full Content Body */}
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#757684] uppercase tracking-wider">
            Record Snippet / Content
          </span>
          <div className="p-4 rounded-2xl bg-[#f3f4f5] dark:bg-[#252832] text-sm text-[#191c1d] dark:text-[#e1e3e4] whitespace-pre-line leading-relaxed font-mono text-xs">
            {meta?.contentFull || item.preview}
          </div>
        </div>

        {/* Tags if any */}
        {meta?.tags && meta.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {meta.tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="px-2.5 py-1 rounded-md bg-[#d5dffd] dark:bg-[#3f51b5]/30 text-[#24389c] dark:text-[#bac3ff] text-xs font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            onClick={() => {
              alert(`Opening record in native application (${item.source.toUpperCase()})...`);
              closeResultDetail();
            }}
            className="w-full py-3 rounded-full bg-[#24389c] text-white text-sm font-semibold hover:bg-[#3f51b5] transition-colors flex items-center justify-center gap-2 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            Open in {item.source.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
};
