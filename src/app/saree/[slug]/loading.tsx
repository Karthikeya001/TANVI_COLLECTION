import React from "react";

export default function SareeDetailLoading() {
  return (
    <div className="min-h-screen bg-[#FBF3E8] px-4 py-6 sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          <div className="aspect-[4/5] max-h-[62vh] animate-pulse rounded-2xl border border-[#A8864A]/35 bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none" />
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-24 w-[72px] shrink-0 animate-pulse rounded-xl bg-[#F3E0D6] sm:flex-1"
              />
            ))}
          </div>
        </div>
        <div className="space-y-5 lg:col-span-6">
          <div className="h-72 animate-pulse rounded-2xl border border-[#A8864A]/30 bg-[#FFFAF3]" />
          <div className="h-64 animate-pulse rounded-2xl border border-[#A8864A]/30 bg-[#FFFAF3]" />
        </div>
      </div>
    </div>
  );
}
