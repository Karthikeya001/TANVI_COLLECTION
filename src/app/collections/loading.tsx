import React from "react";

export default function CollectionsLoading() {
  return (
    <div className="min-h-screen bg-[#FBF3E8] pb-20">
      <div className="border-b border-[#A8864A]/35 bg-[#F3E0D6] px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-3">
          <div className="h-6 w-44 animate-pulse rounded-full bg-[#FFFAF3]/80" />
          <div className="h-10 w-3/4 max-w-lg animate-pulse rounded-xl bg-[#FFFAF3]/80" />
          <div className="h-5 w-2/3 max-w-md animate-pulse rounded-lg bg-[#FFFAF3]/65" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-6 h-16 animate-pulse rounded-2xl border border-[#A8864A]/25 bg-[#FFFAF3]" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-[#A8864A]/30 bg-[#FFFAF3] p-2"
            >
              <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#F4E4D8] sm:aspect-[3/4]" />
              <div className="space-y-2 p-3">
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#F3E0D6]" />
                <div className="h-5 w-5/6 animate-pulse rounded bg-[#F3E0D6]" />
                <div className="h-10 w-full animate-pulse rounded-full bg-[#F3E0D6]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
