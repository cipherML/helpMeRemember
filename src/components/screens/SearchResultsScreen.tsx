import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../search/SearchBar';
import { SourceIcon } from '../common/SourceIcon';
import { ShimmerLoader } from '../common/ShimmerLoader';
import { CategoryType } from '../../types';

export const SearchResultsScreen: React.FC = () => {
  const { 
    searchQuery, 
    searchResults, 
    aiSynthesis, 
    isSearching, 
    activeCategoryFilter, 
    selectCategoryFilter,
    openResultDetail,
    activeCollectionFilter,
    selectCollection
  } = useApp();

  const [isDetailedSynthesisOpen, setIsDetailedSynthesisOpen] = useState(false);

  const categories: { id: CategoryType; label: string; icon?: string }[] = [
    { id: 'all', label: 'All Results' },
    { id: 'chats', label: 'Chats' },
    { id: 'email', label: 'Emails' },
    { id: 'photos', label: 'Photos' },
    { id: 'files', label: 'Files' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'drive', label: 'Drive' },
    { id: 'notes', label: 'Notes' }
  ];

  return (
    <div className="flex-1 w-full max-w-[800px] mx-auto px-5 pt-4 pb-24 md:pb-12 space-y-6 animate-in fade-in duration-200">
      {/* Active Search Input */}
      <SearchBar />

      {/* Active Collection Filter Badge if navigating from Collections */}
      {activeCollectionFilter && (
        <div className="flex items-center justify-between bg-[#d5dffd] dark:bg-[#3f51b5]/30 px-4 py-2 rounded-2xl">
          <span className="text-xs font-semibold text-[#24389c] dark:text-[#bac3ff] flex items-center gap-2">
            <span className="material-symbols-outlined text-base">folder_open</span>
            Filtered by Collection: <span className="uppercase tracking-wide font-bold">{activeCollectionFilter}</span>
          </span>
          <button 
            onClick={() => selectCollection(null)}
            className="text-xs text-[#24389c] dark:text-[#bac3ff] underline font-medium hover:opacity-80"
          >
            Clear Collection Filter
          </button>
        </div>
      )}

      {/* Scrollable Filter Chips */}
      <div className="flex overflow-x-auto gap-2 pb-1 no-scrollbar -mx-5 px-5 md:mx-0 md:px-0">
        {categories.map(cat => {
          const isActive = activeCategoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => selectCategoryFilter(cat.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 ${
                isActive 
                  ? 'bg-[#d5dffd] dark:bg-[#3f51b5] text-[#24389c] dark:text-white shadow-xs' 
                  : 'bg-[#f3f4f5] dark:bg-[#1a1c22] text-[#454652] dark:text-[#c5c5d4] hover:bg-[#e7e8e9] dark:hover:bg-[#252832]'
              }`}
            >
              {isActive && <span className="material-symbols-outlined text-base">done</span>}
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton */}
      {isSearching ? (
        <ShimmerLoader />
      ) : (
        <>
          {/* AI Synthesis Summary Card */}
          {aiSynthesis && (
            <section className="bg-[#f3f4f5] dark:bg-[#1a1c22] rounded-[24px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#e1e3e4] dark:border-[#2a2d36] transition-all space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#3f51b5] text-white p-2.5 rounded-full flex items-center justify-center shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                </div>
                <h2 className="text-xl font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                  {aiSynthesis.title}
                </h2>
              </div>

              <p className="text-sm text-[#454652] dark:text-[#c5c5d4] leading-relaxed">
                {aiSynthesis.summary}
              </p>

              {/* Extracted Key Bullet Points */}
              <ul className="space-y-3 font-normal text-sm text-[#191c1d] dark:text-[#e1e3e4]">
                {aiSynthesis.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-3 bg-white dark:bg-[#252832] p-3 rounded-2xl border border-[#e1e3e4]/60 dark:border-[#2a2d36]">
                    <span className="material-symbols-outlined text-[#24389c] dark:text-[#bac3ff] text-[20px] mt-0.5 shrink-0">
                      {point.icon}
                    </span>
                    <span className="leading-snug">
                      {point.titleBold && <strong className="font-semibold text-[#191c1d] dark:text-[#e1e3e4]">{point.titleBold} </strong>}
                      {point.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Detailed Synthesis Drawer toggle */}
              {aiSynthesis.detailedSynthesis && (
                <div>
                  {isDetailedSynthesisOpen && (
                    <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-[#252832] border border-[#e1e3e4] dark:border-[#2a2d36] text-xs font-mono whitespace-pre-line text-[#454652] dark:text-[#c5c5d4] animate-in fade-in">
                      {aiSynthesis.detailedSynthesis}
                    </div>
                  )}

                  <button
                    onClick={() => setIsDetailedSynthesisOpen(!isDetailedSynthesisOpen)}
                    className="mt-2 bg-[#24389c] text-white font-semibold text-xs px-6 py-3 rounded-full hover:bg-[#3f51b5] transition-colors w-full md:w-auto shadow-xs flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">
                      {isDetailedSynthesisOpen ? 'expand_less' : 'insights'}
                    </span>
                    {isDetailedSynthesisOpen ? 'Hide Synthesis Details' : 'View Detailed Synthesis'}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Results List Section */}
          <section className="space-y-4">
            <div className="flex justify-between items-center pt-2">
              <h3 className="text-lg font-bold text-[#191c1d] dark:text-[#e1e3e4]">
                Direct Sources ({searchResults.length})
              </h3>
              <span className="text-xs text-[#757684]">
                Grouped by relevance
              </span>
            </div>

            {searchResults.length === 0 ? (
              <div className="bg-white dark:bg-[#1a1c22] rounded-[24px] p-8 text-center space-y-3 border border-[#e1e3e4] dark:border-[#2a2d36]">
                <span className="material-symbols-outlined text-4xl text-[#757684]">search_off</span>
                <p className="text-base font-semibold text-[#191c1d] dark:text-[#e1e3e4]">
                  No direct results found for "{searchQuery}"
                </p>
                <p className="text-xs text-[#757684]">
                  Try searching for "Goa", "Laptop", "PAN", "Coffee", or selecting a suggestion chip above.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((item) => (
                  <article
                    key={item.id}
                    onClick={() => openResultDetail(item)}
                    className="bg-white dark:bg-[#1a1c22] rounded-[20px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#e1e3e4] dark:border-[#2a2d36] flex flex-col justify-between hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all cursor-pointer group"
                  >
                    <div>
                      {/* Source Header */}
                      <div className="flex items-center justify-between mb-3">
                        <SourceIcon source={item.source} size={18} showLabel={true} />
                        <span className="text-xs font-medium text-[#757684]">
                          {item.date}
                        </span>
                      </div>

                      {/* Photo Gallery Card specific layout */}
                      {item.metadata?.imageUrl && (
                        <div className="h-32 rounded-xl overflow-hidden mb-3 bg-[#f3f4f5] relative">
                          <img 
                            src={item.metadata.imageUrl} 
                            alt={item.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded-md text-[10px] font-medium flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">photo_library</span>
                            Photos
                          </div>
                        </div>
                      )}

                      {/* Card Title & Snippet */}
                      <h4 className="text-base font-bold text-[#191c1d] dark:text-[#e1e3e4] mb-1.5 line-clamp-2 group-hover:text-[#24389c] dark:group-hover:text-[#bac3ff] transition-colors">
                        {item.title}
                      </h4>
                      
                      <p className="text-xs text-[#757684] line-clamp-3 leading-relaxed mb-4">
                        {item.preview}
                      </p>
                    </div>

                    {/* Open Action Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openResultDetail(item);
                      }}
                      className="text-[#24389c] dark:text-[#bac3ff] text-xs font-semibold border border-[#c5c5d4] dark:border-[#2a2d36] px-4 py-2 rounded-full hover:bg-[#d5dffd] dark:hover:bg-[#3f51b5]/30 transition-colors self-start"
                    >
                      Open in {item.source.toUpperCase()}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
