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

const Sql = dynamic(() => import("./sql-workspace").then((m) => m.SqlWorkspace), {
  ssr: false,
  loading,
});

const Ts = dynamic(() => import("./ts-workspace").then((m) => m.TsWorkspace), {
  ssr: false,
  loading,
});

const Redis = dynamic(() => import("./redis-workspace").then((m) => m.RedisWorkspace), {
  ssr: false,
  loading,
});

const WORKSPACES = { rust: Rust, git: Git, sql: Sql, ts: Ts, react: Ts, mongo: Ts, redis: Redis };

export function ExerciseWorkspaceLazy({ exercise }: { exercise: PublicExercise }) {
  const Workspace = WORKSPACES[exercise.kind];
  return <Workspace exercise={exercise} />;
}
