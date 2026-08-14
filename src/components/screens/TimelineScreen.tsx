import React from 'react';
import { useApp } from '../../context/AppContext';
import { MOCK_TIMELINE_GROUPS } from '../../models/mockData';

export const TimelineScreen: React.FC = () => {
  const { executeSearch, openResultDetail } = useApp();

  return (
    <div className="flex-1 w-full max-w-[800px] mx-auto px-5 pt-4 pb-24 md:pb-12 animate-in fade-in duration-200">
      {/* Title */}
      <h2 className="text-3xl font-bold tracking-tight text-[#191c1d] dark:text-[#e1e3e4] mb-8">
        Timeline
      </h2>

      {/* Chronological Vertical Line Stream */}
      <div className="relative border-l-2 border-[#e7e8e9] dark:border-[#2a2d36] ml-3.5 space-y-12">
        {MOCK_TIMELINE_GROUPS.map((group, gIdx) => (
          <section key={gIdx} className="relative">
            {/* Timeline Circle Bullet Dot */}
            <div className={`absolute -left-[21px] top-1.5 h-4 w-4 rounded-full ring-4 ring-[#f8f9fa] dark:ring-[#121316] ${
              gIdx === 0 ? 'bg-[#24389c] dark:bg-[#3f51b5]' : 'bg-[#c5c5d4] dark:bg-[#454652]'
            }`} />

            {/* Sticky Timeframe Header */}
            <h3 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4] pl-7 mb-4 sticky top-14 bg-[#f8f9fa]/95 dark:bg-[#121316]/95 backdrop-blur-sm z-10 py-2">
              {group.timeframe}
            </h3>

            {/* Events under timeframe */}
            <div className="pl-7 space-y-6">
              {group.events.map((event) => (
                <div 
                  key={event.id}
                  className="bg-white dark:bg-[#1a1c22] rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#e1e3e4] dark:border-[#2a2d36] hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                      {event.title}
                    </h4>
                    <span className="text-xs font-semibold text-[#757684]">
                      {event.time}
                    </span>
                  </div>

                  <p className="text-xs text-[#454652] dark:text-[#c5c5d4] leading-relaxed mb-4">
                    {event.description}
                  </p>

                  {/* Location image map snippet if provided */}
                  {event.locationImage && (
                    <div className="rounded-xl overflow-hidden h-36 mb-4 bg-[#f3f4f5] relative">
                      <img 
                        src={event.locationImage} 
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                      {event.locationName && (
                        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <span className="material-symbols-outlined text-xs">location_on</span>
                          {event.locationName}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Integrated Item Pills */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {event.items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => executeSearch(item.label)}
                        className="flex items-center gap-1.5 bg-[#f3f4f5] dark:bg-[#252832] hover:bg-[#d5dffd] dark:hover:bg-[#3f51b5]/30 px-3 py-1.5 rounded-full border border-[#e1e3e4]/50 dark:border-[#2a2d36] transition-colors text-xs font-medium text-[#191c1d] dark:text-[#e1e3e4]"
                      >
                        <span className={`material-symbols-outlined text-[16px] ${item.colorClass}`}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                        {item.subtext && (
                          <span className="text-[10px] text-[#757684]">({item.subtext})</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
