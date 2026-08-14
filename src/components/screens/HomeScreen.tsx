import React from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../search/SearchBar';
import { MOCK_SUGGESTIONS } from '../../models/mockData';

export const HomeScreen: React.FC = () => {
  const { 
    recentSearches, 
    executeSearch, 
    removeRecentSearch, 
    clearRecentSearches 
  } = useApp();

  return (
    <div className="flex-1 w-full max-w-[800px] mx-auto px-5 pt-8 pb-24 md:pb-12 flex flex-col gap-8 animate-in fade-in duration-200">
      {/* Header Headline Section */}
      <section className="text-center flex flex-col gap-2 pt-2 md:pt-6">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#191c1d] dark:text-[#e1e3e4] leading-tight">
          Find anything from your digital life.
        </h1>
        <p className="text-sm md:text-base text-[#757684] max-w-md mx-auto">
          AI personal search across your emails, files, photos, calendar, and notes in one place.
        </p>
      </section>

      {/* Primary Search Bar */}
      <section className="w-full flex justify-center">
        <SearchBar placeholder="Search emails, chats, photos, files..." />
      </section>

      {/* Quick Suggestion Chips */}
      <section className="w-full flex flex-wrap justify-center gap-2 mt-1">
        {MOCK_SUGGESTIONS.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => executeSearch(chip.label)}
            className="px-3.5 py-2 bg-[#d5dffd] dark:bg-[#3f51b5]/20 hover:bg-[#24389c] hover:text-white dark:hover:bg-[#3f51b5] text-[#58627b] dark:text-[#bac3ff] rounded-xl flex items-center gap-2 transition-all duration-200 text-xs font-semibold active:scale-95 shadow-2xs"
          >
            <span className="material-symbols-outlined text-base">{chip.icon}</span>
            <span>{chip.label}</span>
          </button>
        ))}
      </section>

      {/* Recent Searches List Card */}
      {recentSearches.length > 0 && (
        <section className="w-full flex flex-col mt-4 bg-white dark:bg-[#1a1c22] rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#e1e3e4] dark:border-[#2a2d36] transition-all">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-[#191c1d] dark:text-[#e1e3e4] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#757684]">history</span>
              Recent Searches
            </h2>
            <button
              onClick={clearRecentSearches}
              className="text-xs text-[#757684] hover:text-[#24389c] dark:hover:text-[#bac3ff] font-medium"
            >
              Clear All
            </button>
          </div>

          <div className="flex flex-col gap-1">
            {recentSearches.map((queryText, index) => (
              <div
                key={index}
                className="group flex items-center justify-between hover:bg-[#f3f4f5] dark:hover:bg-[#252832] p-3 rounded-xl transition-colors cursor-pointer"
                onClick={() => executeSearch(queryText)}
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#757684] group-hover:text-[#24389c] dark:group-hover:text-[#bac3ff] transition-colors">
                    history
                  </span>
                  <span className="font-medium text-base text-[#191c1d] dark:text-[#e1e3e4]">
                    {queryText}
                  </span>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRecentSearch(queryText);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[#757684] hover:text-red-500 rounded-full transition-all"
                  title="Remove from history"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
