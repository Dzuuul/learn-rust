"use client";

import { CheckCheckIcon, EyeIcon, LightbulbIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import { Button } from "@/components/ui/button";
import type { PublicExercise } from "@/features/curriculum/content";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { CodeEditor } from "@/features/runner/components/code-editor";
import { runInBrowser } from "@/features/sql/client";
import type { SqlResponse } from "@/features/sql/sql.worker";
import { checkExercise, revealSolution } from "../actions";
import type { ExerciseCheck } from "../types";
import { TestReport } from "./test-report";

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; report: ExerciseCheck }
  | { status: "failed"; error: string };

const draftKey = (id: string) => `latihan:${id}`;
const START = "-- Tulis query-mu di sini\n";

/** Hanya dirender di browser (lihat exercise-workspace-lazy), jadi aman membaca localStorage. */
export function SqlWorkspace({ exercise }: { exercise: PublicExercise }) {
  const [sql, setSql] = useState(() => localStorage.getItem(draftKey(exercise.id)) ?? START);
  const [result, setResult] = useState<SqlResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<string | null>(null);
  const busy = running || check.status === "checking";

  function update(value: string) {
    setSql(value);
    localStorage.setItem(draftKey(exercise.id), value);
  }

  async function execute() {
    setRunning(true);
    const response = await runInBrowser(exercise.starter, sql);
    setResult(response);
    setRunning(false);
    return response;
  }

  async function onRun() {
    setCheck({ status: "idle" });
    await execute();
  }

  async function onCheck() {
    setCheck({ status: "checking" });
    const response = await execute();
    if (!response.ok) {
      setCheck({ status: "idle" });
      return;
    }
    try {
      const { columns, rows } = response;
      const checked = await checkExercise(exercise.id, JSON.stringify({ sql, columns, rows }));
      if (checked.ok && checked.data.reward) {
        announceReward(
          checked.data.reward,
          checked.data.passed ? "Latihan lulus." : "Hari aktif tercatat.",
        );
      }
      setCheck(
        checked.ok
          ? { status: "done", report: checked.data }
          : { status: "failed", error: checked.error },
      );
    } catch {
      setCheck({ status: "failed", error: "Koneksi ke server terputus. Coba lagi." });
    }
  }

  async function onReveal() {
    const revealed = await revealSolution(exercise.id);
    if (revealed.ok) setSolution(revealed.data);
  }

  return (
    <div className="space-y-3">
      <details className="rounded-lg border bg-card">
        <summary className="cursor-pointer px-4 py-2 text-sm font-semibold">
          Lihat tabel dan data awal
        </summary>
        <pre className="max-h-72 overflow-auto border-t px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
          {exercise.starter}
        </pre>
      </details>

      <CodeEditor
        value={sql}
        onChange={update}
        onRun={onRun}
        language="sql"
        label={`Query latihan: ${exercise.title}`}
        minHeight="9rem"
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <Button onClick={onCheck} disabled={busy}>
          <CheckCheckIcon />
          {check.status === "checking" ? "Memeriksa…" : "Periksa jawaban"}
        </Button>
        <Button variant="outline" onClick={onRun} disabled={busy}>
          <PlayIcon />
          Jalankan
        </Button>
        {hintsShown < exercise.hints.length && (
          <Button variant="ghost" onClick={() => setHintsShown((n) => n + 1)}>
            <LightbulbIcon />
            Petunjuk ({hintsShown + 1}/{exercise.hints.length})
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => {
            update(START);
            setResult(null);
            setCheck({ status: "idle" });
          }}
        >
          <RotateCcwIcon />
          Mulai ulang
        </Button>
        {check.status === "done" && !check.report.passed && !solution && (
          <Button variant="ghost" onClick={onReveal}>
            <EyeIcon />
            Lihat solusi
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Database PostgreSQL berjalan di browsermu. Pemakaian pertama mengunduh sekitar 5 MB.
      </p>

      {hintsShown > 0 && (
        <ol className="space-y-2 border-l-2 border-ochre/60 pl-4 text-[0.95rem]">
          {exercise.hints.slice(0, hintsShown).map((hint, index) => (
            <li key={index}>
              <InlineMarkdown text={hint} />
            </li>
          ))}
        </ol>
      )}

      <div aria-live="polite">
        {running ? (
          <p className="rounded-lg border bg-code px-4 py-3 text-sm">Menjalankan query…</p>
        ) : (
          result && <ResultTable result={result} />
        )}
      </div>

      {check.status === "done" && <TestReport report={check.report} />}
      {check.status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {check.error}
        </p>
      )}

      {solution && (
        <div className="space-y-2">
          <p className="text-sm font-semibold">Contoh solusi</p>
          <pre className="overflow-x-auto rounded-lg border bg-code px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
            {solution}
          </pre>
        </div>
      )}
    </div>
  );
}

function ResultTable({ result }: { result: SqlResponse }) {
  if (!result.ok) {
    return (
      <pre className="rounded-lg border border-oxide bg-code px-4 py-3 font-mono text-[0.8125rem] whitespace-pre-wrap text-oxide">
        {result.error}
      </pre>
    );
  }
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
