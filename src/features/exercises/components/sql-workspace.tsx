"use client";

import type { PublicExercise } from "@/features/curriculum/content";
import { runSqlInBrowser } from "@/features/sql/client";
import type { SqlResponse } from "@/features/sql/sql.worker";
import type { WorkerFailure } from "@/features/runner/worker-client";
import { BrowserWorkspace, RunError, type BrowserRun } from "./browser-workspace";

export function SqlWorkspace({ exercise }: { exercise: PublicExercise }) {
  async function run(sql: string): Promise<BrowserRun> {
    const result = await runSqlInBrowser({
      setup: exercise.starter,
      query: sql,
      check: exercise.check,
    });
    return {
      view: <ResultTable result={result} />,
      submission: result.ok
        ? JSON.stringify({ sql, columns: result.columns, rows: result.rows })
        : null,
    };
  }

  return (
    <BrowserWorkspace
      exercise={exercise}
      language="sql"
      initialCode={"-- Tulis query-mu di sini\n"}
      editorLabel={`Query latihan: ${exercise.title}`}
      note="Database PostgreSQL berjalan di browsermu. Pemakaian pertama mengunduh sekitar 5 MB."
      run={run}
      intro={
        <details className="rounded-lg border bg-card">
          <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">
            Lihat tabel dan data awal
          </summary>
          <pre className="max-h-72 overflow-auto border-t px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
            {exercise.starter}
            {exercise.check &&
              `\n\n-- Dijalankan sesudah jawabanmu; hasilnya yang dinilai:\n${exercise.check}`}
          </pre>
        </details>
      }
    />
  );
}

export function ResultTable({ result }: { result: SqlResponse | WorkerFailure }) {
  if (!result.ok) return <RunError message={result.error} />;
  if (result.columns.length === 0) {
    return <p className="rounded-lg border bg-code px-4 py-3 text-sm">Tidak ada baris hasil.</p>;
  }
  return (
    <div className="max-h-80 overflow-auto rounded-lg border bg-code" tabIndex={0}>
      <table className="w-full font-mono text-[0.8125rem]">
        <caption className="px-3 py-1.5 text-left text-muted-foreground">
          {result.rows.length} baris
        </caption>
        <thead>
          <tr>
            {result.columns.map((column, index) => (
              <th key={index} scope="col" className="border-y px-3 py-1.5 text-left">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, index) => (
                <td key={index} className="border-b px-3 py-1 whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
