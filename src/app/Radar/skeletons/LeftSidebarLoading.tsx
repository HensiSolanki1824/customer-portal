import React from 'react';

const LeftSidebarLoading = () => (
  <>
    {[...Array(5)].map((_, index) => (
      <div
        key={index}
        className="p-4 rounded-lg border border-utilityGray200 bg-white shadow-none overflow-hidden flex gap-x-3"
      >
        <div className="rounded-md border bordr-utilityGray200 bg-gray50 w-12 h-12 flex items-center justify-center flex-none custom-loading">
          <div className="pt-1 w-6">wa</div>
        </div>
        <div className="flex-1 space-y-4 min-w-0">
          <div className="flex justify-between gap-x-2">
            <div className="space-y-1.5">
              <div className="flex items-center flex-wrap gap-x-2.5">
                <p className="text-grayLight900 text-sm font-semibold truncate custom-loading">
                  #WAL-TC3B-942
                </p>
              </div>
              <div className="flex gap-1.5 items-center text-xs custom-loading w-fit">
                <span>Last location update</span>
              </div>
            </div>
            <div className="flex gap-x-2">
              <div className="w-9 h-9 rounded-md custom-loading"></div>
              <div className="w-9 h-9 rounded-md custom-loading"></div>
            </div>
          </div>
          <div className="flex items-center gap-x-2.5">
            <div className="flex-1 flex gap-x-2.5 truncate text-xs leading-[1.5] custom-loading">
              1050 Rue De la Gauchetière O, Montréal, QC H3B 4C9, Canada
            </div>
          </div>
        </div>
      </div>
    ))}
  </>
);

export default LeftSidebarLoading;
