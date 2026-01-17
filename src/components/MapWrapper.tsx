"use client";

import dynamic from "next/dynamic";

const Map = dynamic(() => import("./Map"), {
    ssr: false,
    loading: () => (
        <div className="h-[500px] w-full rounded-xl bg-gray-200 animate-pulse flex items-center justify-center">
            <p className="text-gray-500 font-medium">Loading Map...</p>
        </div>
    ),
});

export default Map;
