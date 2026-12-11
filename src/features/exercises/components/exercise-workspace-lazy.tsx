"use client";

import dynamic from "next/dynamic";
import type { PublicExercise } from "@/features/curriculum/content";

const loading = () => <div className="h-64 animate-pulse rounded-lg border bg-code" aria-hidden />;

// Keduanya hanya dirender di browser (draf dibaca dari localStorage) dan dimuat sesuai jenisnya.
const Rust = dynamic(() => import("./exercise-workspace").then((m) => m.ExerciseWorkspace), {
  ssr: false,
  loading,
});
const Git = dynamic(() => import("./git-workspace").then((m) => m.GitWorkspace), {
  ssr: false,
  loading,
});

export function ExerciseWorkspaceLazy({ exercise }: { exercise: PublicExercise }) {
  return exercise.kind === "git" ? <Git exercise={exercise} /> : <Rust exercise={exercise} />;
}
