"use client";

import type { PublicExercise } from "@/features/curriculum/content";
import { createRedis } from "@/features/redis-sim/redis";
import { CommandLog } from "@/features/runner/components/command-log";
import { BrowserWorkspace, type BrowserRun } from "./browser-workspace";

export function RedisWorkspace({ exercise }: { exercise: PublicExercise }) {
  async function run(code: string): Promise<BrowserRun> {
    const redis = createRedis();
    redis(exercise.starter);
    const lines = redis(code);
    return {
      view: <CommandLog prompt=">" lines={lines} />,
      submission: code,
    };
  }

  return (
    <BrowserWorkspace
      exercise={exercise}
      language="text"
      initialCode={"# Satu perintah per baris\n"}
      editorLabel={`Perintah latihan: ${exercise.title}`}
      note="Ini simulator Redis di browsermu, dengan subset perintah yang dipakai di materi."
      run={run}
      intro={
        <details className="rounded-lg border bg-card">
          <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">
            Lihat data awal dan pemeriksaan
          </summary>
          <pre className="max-h-72 overflow-auto border-t px-4 py-3 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap">
            {exercise.starter && `# Sudah dijalankan\n${exercise.starter}\n`}
            {`# Diperiksa sesudah jawabanmu (@tunggu memajukan waktu)\n${exercise.check}`}
          </pre>
        </details>
      }
    />
  );
}
