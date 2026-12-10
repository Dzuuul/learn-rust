"use client";

import dynamic from "next/dynamic";

export const ExerciseWorkspaceLazy = dynamic(
  () => import("./exercise-workspace").then((m) => m.ExerciseWorkspace),
  {
    ssr: false,
    loading: () => <div className="h-64 animate-pulse rounded-lg border bg-code" aria-hidden />,
  },
);
