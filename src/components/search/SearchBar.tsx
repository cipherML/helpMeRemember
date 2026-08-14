import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { MOCK_SUGGESTIONS } from '../../models/mockData';

interface SearchBarProps {
  autoFocus?: boolean;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  autoFocus = false,
  placeholder = 'Search emails, chats, photos, files...'
}) => {
  const { 
    searchQuery, 
    setSearchQuery, 
    executeSearch, 
    recentSearches, 
    setVoiceModalOpen, 
    setCameraModalOpen 
  } = useApp();

  const [inputVal, setInputVal] = useState(searchQuery);
  const [isFocused, setIsFocused] = useState(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync external search query updates (e.g. from chip clicks or recent searches)
  useEffect(() => {
    setInputVal(searchQuery);
  }, [searchQuery]);

  // Handle typing with debounced auto-search
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputVal(value);
    setSearchQuery(value);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      if (value.trim().length > 0) {
        executeSearch(value);
      }
    }, 300);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      executeSearch(inputVal);
      setIsFocused(false);
    }
  };

  const handleClear = () => {
    setInputVal('');
    setSearchQuery('');
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
  };

  const filteredSuggestions = MOCK_SUGGESTIONS.filter(s => 
    s.label.toLowerCase().includes(inputVal.toLowerCase())
  );

  const matchingRecentSearches = recentSearches.filter(r => 
    r.toLowerCase().includes(inputVal.toLowerCase())
  );

  return (
    <div className="relative w-full z-20">
      {/* Primary Pill Search Container */}
      <div 
        className={`relative w-full bg-[#f3f4f5] dark:bg-[#1a1c22] rounded-[28px] transition-all duration-300 flex items-center px-4 md:px-5 min-h-[56px] py-2 border ${
          isFocused 
            ? 'bg-white dark:bg-[#1f222a] border-[#24389c] dark:border-[#3f51b5] shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-2 ring-[#3f51b5]/20' 
            : 'border-transparent hover:border-[#c5c5d4]/50'
        }`}
      >
        <span className={`material-symbols-outlined mr-3 transition-colors ${
          isFocused ? 'text-[#24389c] dark:text-[#bac3ff]' : 'text-[#757684]'
        }`}>
          search
        </span>

        <input
          type="text"
          value={inputVal}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)} // Delay so dropdown clicks trigger
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          placeholder={placeholder}
          className="flex-1 bg-transparent border-none outline-none font-normal text-base text-[#191c1d] dark:text-[#e1e3e4] placeholder-[#757684] focus:ring-0 p-0"
        />

        {/* Clear Button */}
        {inputVal && (
          <button
            onClick={handleClear}
            className="p-1 rounded-full hover:bg-[#e1e3e4] dark:hover:bg-[#2e313b] text-[#757684] mr-1 transition-colors"
            title="Clear search"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}

        {/* Action Buttons: Voice Search & Camera Search */}
        <div className="flex items-center gap-1 ml-2 text-[#757684]">
          <button
            type="button"
            onClick={() => setVoiceModalOpen(true)}
            className="p-2 rounded-full hover:bg-[#e1e3e4] dark:hover:bg-[#2e313b] hover:text-[#24389c] dark:hover:text-[#bac3ff] transition-colors active:scale-90"
            title="Voice Search"
          >
            <span className="material-symbols-outlined text-[20px]">mic</span>
          </button>
          
          <button
            type="button"
            onClick={() => setCameraModalOpen(true)}
            className="p-2 rounded-full hover:bg-[#e1e3e4] dark:hover:bg-[#2e313b] hover:text-[#24389c] dark:hover:text-[#bac3ff] transition-colors active:scale-90"
            title="Camera Search / Scan Document"
          >
            <span className="material-symbols-outlined text-[20px]">center_focus_weak</span>
          </button>
        </div>
      </div>

      {/* Focus Suggestions & Recent Searches Dropdown overlay */}
      {isFocused && inputVal.length > 0 && (matchingRecentSearches.length > 0 || filteredSuggestions.length > 0) && (
        <div className="absolute top-[64px] left-0 right-0 bg-white dark:bg-[#1a1c22] rounded-[20px] shadow-xl border border-[#e1e3e4] dark:border-[#2a2d36] overflow-hidden p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {matchingRecentSearches.length > 0 && (
            <div className="mb-2">
              <div className="text-xs font-medium text-[#757684] px-3 py-1.5 uppercase tracking-wider">
                Recent Searches
              </div>
              {matchingRecentSearches.slice(0, 3).map((queryText, idx) => (
                <button
                  key={idx}
                  onMouseDown={() => executeSearch(queryText)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[#f3f4f5] dark:hover:bg-[#252832] text-left transition-colors text-sm text-[#191c1d] dark:text-[#e1e3e4]"
                >
                  <span className="material-symbols-outlined text-[#757684] text-[18px]">history</span>
                  <span>{queryText}</span>
                </button>
              ))}
            </div>
          )}

          {filteredSuggestions.length > 0 && (
            <div>
              <div className="text-xs font-medium text-[#757684] px-3 py-1.5 uppercase tracking-wider">
                Categories
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {filteredSuggestions.slice(0, 6).map((sug, idx) => (
                  <button
                    key={idx}
                    onMouseDown={() => executeSearch(sug.label)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f3f4f5] dark:bg-[#252832] hover:bg-[#d5dffd] dark:hover:bg-[#3f51b5]/30 hover:text-[#24389c] dark:hover:text-[#bac3ff] text-left transition-colors text-xs font-medium text-[#454652] dark:text-[#c5c5d4]"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#24389c] dark:text-[#bac3ff]">{sug.icon}</span>
                    <span>{sug.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
