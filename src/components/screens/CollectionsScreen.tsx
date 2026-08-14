import React from 'react';
import { useApp } from '../../context/AppContext';
import { MOCK_COLLECTIONS } from '../../models/mockData';
import { CollectionType } from '../../types';

export const CollectionsScreen: React.FC = () => {
  const { selectCollection } = useApp();

  const handleCollectionClick = (collectionId: CollectionType) => {
    selectCollection(collectionId);
  };

  return (
    <div className="flex-1 w-full max-w-[800px] mx-auto px-5 pt-4 pb-24 md:pb-12 animate-in fade-in duration-200">
      {/* Title Header */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold tracking-tight text-[#191c1d] dark:text-[#e1e3e4] mb-1">
          Collections
        </h2>
        <p className="text-sm text-[#757684]">
          Organize and browse your saved digital memories.
        </p>
      </div>

      {/* Collections Bento Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {MOCK_COLLECTIONS.map((col) => (
          <button
            key={col.id}
            onClick={() => handleCollectionClick(col.id)}
            className="group relative flex flex-col items-start p-5 bg-white dark:bg-[#1a1c22] rounded-[24px] shadow-[0px_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0px_8px_30px_rgba(0,0,0,0.08)] border border-[#e1e3e4] dark:border-[#2a2d36] transition-all duration-300 text-left aspect-square justify-between active:scale-[0.97]"
          >
            {/* Subtle Gradient Hover Backdrop */}
            <div className={`absolute inset-0 bg-gradient-to-br ${col.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-[24px]`} />

            {/* Icon Bubble */}
            <div className="relative z-10 p-2.5 bg-[#f3f4f5] dark:bg-[#252832] text-[#24389c] dark:text-[#bac3ff] rounded-full mb-2 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[24px]">
                {col.iconName}
              </span>
            </div>

            {/* Title & Count */}
            <div className="relative z-10 mt-auto w-full">
              <h3 className="font-bold text-base text-[#191c1d] dark:text-[#e1e3e4] mb-0.5 truncate leading-snug">
                {col.title}
              </h3>
              <p className="text-xs font-medium text-[#757684]">
                {col.count} Items
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
