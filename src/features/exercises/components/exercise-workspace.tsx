"use client";

import { CheckCheckIcon, EyeIcon, LightbulbIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InlineMarkdown } from "@/components/inline-markdown";
import type { PublicExercise } from "@/features/curriculum/content";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { CodeEditor } from "@/features/runner/components/code-editor";
import { RunOutput } from "@/features/runner/components/run-output";
import { useRunner } from "@/features/runner/hooks/use-runner";
import { checkExercise, revealSolution } from "../actions";
import type { ExerciseCheck } from "../types";
import { TestReport } from "./test-report";

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; report: ExerciseCheck }
  | { status: "failed"; error: string };

const draftKey = (id: string) => `latihan:${id}`;

/** Hanya dirender di browser (lihat exercise-workspace-lazy), jadi aman membaca localStorage. */
export function ExerciseWorkspace({ exercise }: { exercise: PublicExercise }) {
  const [code, setCode] = useState(
    () => localStorage.getItem(draftKey(exercise.id)) ?? exercise.starter,
  );
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<string | null>(null);
  const runner = useRunner();
  const busy = runner.running || check.status === "checking";
  const attempted = check.status === "done" && !check.report.passed;

  function updateCode(value: string) {
    setCode(value);
    localStorage.setItem(draftKey(exercise.id), value);
  }

  async function onCheck() {
    setCheck({ status: "checking" });
    try {
      const result = await checkExercise(exercise.id, code);
      if (result.ok && result.data.reward) {
        announceReward(
          result.data.reward,
          result.data.passed ? "Latihan lulus." : "Hari aktif tercatat.",
        );
      }
      setCheck(
        result.ok
          ? { status: "done", report: result.data }
          : { status: "failed", error: result.error },
      );
    } catch {
      setCheck({ status: "failed", error: "Koneksi ke server terputus. Coba lagi." });
    }
  }

  async function onReveal() {
    const result = await revealSolution(exercise.id);
    if (result.ok) setSolution(result.data);
  }

  function onReset() {
    updateCode(exercise.starter);
    setCheck({ status: "idle" });
  }

  return (
    <div className="space-y-3">
      <CodeEditor
        value={code}
        onChange={updateCode}
        onRun={onCheck}
        label={`Kode latihan: ${exercise.title}`}
        minHeight="14rem"
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <Button onClick={onCheck} disabled={busy}>
          <CheckCheckIcon />
          {check.status === "checking" ? "Memeriksa…" : "Periksa jawaban"}
        </Button>
        <Button variant="outline" onClick={() => runner.run(code)} disabled={busy}>
          <PlayIcon />
          Jalankan
        </Button>
        {hintsShown < exercise.hints.length && (
          <Button variant="ghost" onClick={() => setHintsShown((n) => n + 1)}>
            <LightbulbIcon />
            Petunjuk ({hintsShown + 1}/{exercise.hints.length})
          </Button>
        )}
        <Button variant="ghost" onClick={onReset} disabled={busy}>
          <RotateCcwIcon />
          Mulai ulang
        </Button>
        {attempted && !solution && (
          <Button variant="ghost" onClick={onReveal}>
            <EyeIcon />
            Lihat solusi
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Ctrl/Cmd + Enter untuk memeriksa. Hasil tersimpan jika kamu sudah masuk.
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

      {check.status === "done" && <TestReport report={check.report} />}
      {check.status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          {check.error}
        </p>
      )}
      {check.status === "idle" && <RunOutput state={runner.state} />}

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
