import React from 'react';

export const ShimmerLoader: React.FC = () => {
  return (
    <div className="w-full space-y-4 animate-pulse">
      {/* AI Card Shimmer */}
      <div className="w-full bg-white dark:bg-[#1a1c22] rounded-[20px] p-6 border border-[#e1e3e4] dark:border-[#2a2d36] shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#e7e8e9] dark:bg-[#2e313b]"></div>
          <div className="h-6 w-48 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-md"></div>
        </div>
        <div className="h-4 w-full bg-[#f0f1f2] dark:bg-[#252832] rounded-md"></div>
        <div className="h-4 w-3/4 bg-[#f0f1f2] dark:bg-[#252832] rounded-md"></div>
        <div className="space-y-2 pt-2">
          <div className="h-4 w-2/3 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-md"></div>
          <div className="h-4 w-4/5 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-md"></div>
        </div>
      </div>

      {/* Result Cards Shimmer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        {[1, 2, 3, 4].map(i => (
          <div 
            key={i} 
            className="bg-white dark:bg-[#1a1c22] rounded-[20px] p-5 border border-[#e1e3e4] dark:border-[#2a2d36] h-44 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-4 w-24 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-md"></div>
                <div className="h-3 w-16 bg-[#f0f1f2] dark:bg-[#252832] rounded-md"></div>
              </div>
              <div className="h-5 w-3/4 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-md"></div>
              <div className="h-4 w-full bg-[#f0f1f2] dark:bg-[#252832] rounded-md"></div>
            </div>
            <div className="h-8 w-28 bg-[#e7e8e9] dark:bg-[#2e313b] rounded-full self-start"></div>
          </div>
        ))}
      </div>
    </div>
  );
};
