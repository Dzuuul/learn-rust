"use client";

import dynamic from "next/dynamic";

export const PlaygroundLazy = dynamic(() => import("./playground").then((m) => m.Playground), {
  ssr: false,
  loading: () => (
    <div className="h-[min(65dvh,36rem)] animate-pulse rounded-lg border bg-code" aria-hidden />
  ),
});
