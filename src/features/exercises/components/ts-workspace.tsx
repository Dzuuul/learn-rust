"use client";

import type { PublicExercise } from "@/features/curriculum/content";
import type { WorkerFailure } from "@/features/runner/worker-client";
import { runTsInBrowser } from "@/features/ts-run/client";
import type { TsResponse } from "@/features/ts-run/ts.worker";
import { BrowserWorkspace, RunError, type BrowserRun } from "./browser-workspace";
import { ReactPreview } from "./react-preview";

export function TsWorkspace({ exercise }: { exercise: PublicExercise }) {
  const react = exercise.kind === "react";
  const mode = exercise.kind === "react" || exercise.kind === "mongo" ? exercise.kind : "ts";

  async function run(code: string): Promise<BrowserRun> {
    const result = await runTsInBrowser(mode, code, exercise.check);
    return {
      // key: setiap kali dijalankan, pratinjau dimulai dari keadaan awal.
      view: <TsOutput key={Date.now()} result={result} />,
      // Error tipe tetap dikirim: server mencatatnya sebagai percobaan yang belum lulus.
      submission: result.ok
        ? JSON.stringify({ code, typeErrors: result.diagnostics.length, output: result.output })
        : null,
    };
  }

  return (
    <BrowserWorkspace
      exercise={exercise}
      language={react ? "tsx" : "ts"}
      initialCode={exercise.starter}
      editorLabel={`Kode latihan: ${exercise.title}`}
      note={
        react
          ? "Kode berjalan di browsermu. Buat komponen bernama App untuk melihat pratinjaunya."
          : mode === "mongo"
            ? "Query dijalankan di browsermu dengan mingo, yang meniru bahasa query MongoDB."
            : "Compiler TypeScript berjalan di browsermu, dengan mode strict."
      }
      run={run}
      intro={
        <details className="rounded-lg border bg-card">
          <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">
            Lihat kode pemeriksaan
          </summary>
          <pre className="max-h-72 overflow-auto border-t px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
            {exercise.check}
          </pre>
        </details>
      }
    />
  );
}

export function TsOutput({ result }: { result: TsResponse | WorkerFailure }) {
  if (!result.ok) return <RunError message={result.error} />;
  if (result.diagnostics.length) return <RunError message={result.diagnostics.join("\n")} />;
  return (
    <div className="space-y-2">
      <pre className="max-h-72 overflow-auto rounded-lg border bg-code px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
        {result.output.join("\n") || "(tidak ada output)"}
      </pre>
      {result.error && <RunError message={result.error} />}
      {result.previewJs && !result.error && <ReactPreview js={result.previewJs} />}
    </div>
  );
}
