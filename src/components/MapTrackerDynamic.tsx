"use client";

import dynamic from "next/dynamic";

const MapTracker = dynamic(() => import("./MapTracker"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center text-slate-500 font-medium">Loading map engine...</div>
});

export default MapTracker;
