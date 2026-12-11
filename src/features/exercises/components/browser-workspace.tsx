"use client";

import { CheckCheckIcon, EyeIcon, LightbulbIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import { Button } from "@/components/ui/button";
import type { PublicExercise } from "@/features/curriculum/content";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { CodeEditor, type CodeEditorProps } from "@/features/runner/components/code-editor";
import { checkExercise, revealSolution } from "../actions";
import type { ExerciseCheck } from "../types";
import { TestReport } from "./test-report";

export type BrowserRun = {
  /** Yang ditampilkan di bawah editor. */
  view: ReactNode;
  /** Yang dikirim ke server untuk dinilai; null bila kode belum bisa dijalankan. */
  submission: string | null;
};

type Props = {
  exercise: PublicExercise;
  language: NonNullable<CodeEditorProps["language"]>;
  initialCode: string;
  editorLabel: string;
  note: string;
  intro?: ReactNode;
  run: (code: string) => Promise<BrowserRun>;
};

type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; report: ExerciseCheck }
  | { status: "failed"; error: string };

const draftKey = (id: string) => `latihan:${id}`;

/**
 * Kerangka latihan yang kodenya dijalankan di browser (SQL dan TypeScript).
 * Hanya dirender di browser (lihat exercise-workspace-lazy), jadi aman membaca localStorage.
 */
export function BrowserWorkspace(props: Props) {
  const { exercise, language, initialCode, editorLabel, note, intro, run } = props;
  const [code, setCode] = useState(
    () => localStorage.getItem(draftKey(exercise.id)) ?? initialCode,
  );
  const [view, setView] = useState<ReactNode>(null);
  const [running, setRunning] = useState(false);
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<string | null>(null);
  const busy = running || check.status === "checking";

  function update(value: string) {
    setCode(value);
    localStorage.setItem(draftKey(exercise.id), value);
  }

  async function execute() {
    setRunning(true);
    const result = await run(code);
    setView(result.view);
    setRunning(false);
    return result.submission;
  }

  async function onRun() {
    setCheck({ status: "idle" });
    await execute();
  }

  async function onCheck() {
    setCheck({ status: "checking" });
    const submission = await execute();
    if (submission === null) {
      setCheck({ status: "idle" });
      return;
    }
    try {
      const checked = await checkExercise(exercise.id, submission);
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
      {intro}

      <CodeEditor
        value={code}
        onChange={update}
        onRun={onRun}
        language={language}
        label={editorLabel}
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
            update(initialCode);
            setView(null);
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
      <p className="text-xs text-muted-foreground">{note}</p>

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
          <p className="rounded-lg border bg-code px-4 py-3 text-sm">Menjalankan…</p>
        ) : (
          view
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

export function RunError({ message }: { message: string }) {
  return (
    <pre className="rounded-lg border border-oxide bg-code px-4 py-3 font-mono text-[0.8125rem] whitespace-pre-wrap text-oxide">
      {message}
    </pre>
  );
}
