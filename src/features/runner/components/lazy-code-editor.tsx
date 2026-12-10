"use client";

import dynamic from "next/dynamic";

/** CodeMirror cukup besar, jadi hanya dimuat ketika editor benar-benar ditampilkan. */
export const LazyCodeEditor = dynamic(() => import("./code-editor").then((m) => m.CodeEditor), {
  ssr: false,
  loading: () => <div className="h-48 animate-pulse rounded-lg border bg-code" aria-hidden />,
});
