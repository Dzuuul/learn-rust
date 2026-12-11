"use client";

import { CheckCheckIcon, EyeIcon, LightbulbIcon, RotateCcwIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import { Button } from "@/components/ui/button";
import type { PublicExercise } from "@/features/curriculum/content";
import { CommitGraph } from "@/features/git-sim/commit-graph";
import {
  changes,
  commandLines,
  headFiles,
  MAX_COMMANDS,
  replay,
  type Repo,
  run,
} from "@/features/git-sim/repo";
import { announceReward } from "@/features/rewards/components/announce-reward";
import { cn } from "@/lib/utils";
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
export function GitWorkspace({ exercise }: { exercise: PublicExercise }) {
  const [lines, setLines] = useState(() =>
    commandLines(localStorage.getItem(draftKey(exercise.id)) ?? ""),
  );
  const [input, setInput] = useState("");
  const [recall, setRecall] = useState<number | null>(null);
  const [check, setCheck] = useState<CheckState>({ status: "idle" });
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<string | null>(null);
  const log = useRef<HTMLDivElement>(null);

  const start = useMemo(() => replay(commandLines(exercise.starter)), [exercise.starter]);
  const { repo, history } = useMemo(
    () =>
      lines.reduce(
        (acc, line) => {
          const step = run(acc.repo, line);
          acc.history.push({ line, output: step.output, failed: step.failed });
          return { repo: step.repo, history: acc.history };
        },
        { repo: start, history: [] as { line: string; output: string; failed: boolean }[] },
      ),
    [lines, start],
  );

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [history.length]);

  function save(next: string[]) {
    setLines(next);
    localStorage.setItem(draftKey(exercise.id), next.join("\n"));
    setCheck({ status: "idle" });
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const line = input.trim();
    if (!line || lines.length >= MAX_COMMANDS) return;
    if (line === "clear") save(lines);
    else save([...lines, line]);
    setInput("");
    setRecall(null);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const index = (recall ?? lines.length) + (event.key === "ArrowUp" ? -1 : 1);
    const clamped = Math.min(Math.max(index, 0), lines.length);
    setRecall(clamped);
    setInput(lines[clamped] ?? "");
  }

  async function onCheck() {
    if (lines.length === 0) {
      setCheck({ status: "failed", error: "Jalankan dulu perintahmu di terminal." });
      return;
    }
    setCheck({ status: "checking" });
    try {
      const result = await checkExercise(exercise.id, lines.join("\n"));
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

  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="overflow-hidden rounded-lg border bg-code font-mono text-[0.8125rem]">
          <div
            ref={log}
            role="log"
            aria-label="Keluaran terminal"
            className="h-64 overflow-auto px-3 py-2"
          >
            <p className="text-muted-foreground">Ketik help untuk melihat daftar perintah.</p>
            {history.map((entry, index) => (
              <div key={index} className="mt-1.5">
                <p className="font-semibold">
                  <span aria-hidden className="text-flare">
                    ${" "}
                  </span>
                  {entry.line}
                </p>
                {entry.output && (
                  <pre className={cn("whitespace-pre-wrap", entry.failed && "text-oxide")}>
                    {entry.output}
                  </pre>
                )}
              </div>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t px-3">
            <span aria-hidden className="text-flare">
              $
            </span>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              aria-label={`Perintah untuk latihan: ${exercise.title}`}
              placeholder="git status"
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={200}
              className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:underline sm:text-[0.8125rem]"
            />
            <Button type="submit" size="sm" variant="ghost">
              Jalankan
            </Button>
          </form>
        </div>
        <div className="space-y-4 rounded-lg border bg-card p-3">
          <Areas repo={repo} />
          <div className="max-h-56 overflow-auto border-t pt-2">
            <CommitGraph repo={repo} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button onClick={onCheck} disabled={check.status === "checking"}>
          <CheckCheckIcon />
          {check.status === "checking" ? "Memeriksa…" : "Periksa jawaban"}
        </Button>
        {hintsShown < exercise.hints.length && (
          <Button variant="ghost" onClick={() => setHintsShown((n) => n + 1)}>
            <LightbulbIcon />
            Petunjuk ({hintsShown + 1}/{exercise.hints.length})
          </Button>
        )}
        <Button variant="ghost" onClick={() => save([])}>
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
        Ini simulator, bukan terminal sungguhan. Hasil tersimpan jika kamu sudah masuk.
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

/** Tiga area Git: berkas yang diubah, yang sudah di-stage, dan yang sudah di-commit. */
function Areas({ repo }: { repo: Repo }) {
  if (!repo.initialized) {
    return (
      <p className="text-sm text-muted-foreground">
        Folder ini belum menjadi repository. Berkas: {Object.keys(repo.work).join(", ") || "kosong"}
        .
      </p>
    );
  }
  const areas = [
    {
      title: "Belum di-stage",
      files: changes(repo.index, repo.work).map((c) => `${c.file} (${c.kind})`),
      tone: "border-oxide",
    },
    {
      title: "Staging",
      files: changes(headFiles(repo), repo.index).map((c) => `${c.file} (${c.kind})`),
      tone: "border-ochre",
    },
    { title: "Sudah di-commit", files: Object.keys(headFiles(repo)), tone: "border-verdigris" },
  ];

  return (
    <dl className="space-y-2 text-sm">
      {areas.map((area) => (
        <div key={area.title} className={cn("border-l-4 pl-2", area.tone)}>
          <dt className="font-semibold">{area.title}</dt>
          <dd className="font-mono text-xs break-words text-muted-foreground">
            {area.files.join(", ") || "kosong"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
