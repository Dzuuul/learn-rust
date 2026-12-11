import type { CSSProperties, ReactNode } from "react";
import { Ferris, type FerrisMood } from "@/components/ferris";
import { cn } from "@/lib/utils";
import { summarizeExecution, type ExecutionSummary } from "../lib/diagnostics";
import type { RunState } from "../hooks/use-runner";
import { Diagnostics } from "./diagnostics";
import { StatusBadge } from "./status-badge";

const MOOD: Record<ExecutionSummary["tone"], FerrisMood> = {
  success: "happy",
  warning: "idle",
  error: "sad",
  expected: "confused",
};

export function RunOutput({
  state,
  expectError = false,
}: {
  state: RunState;
  /** Contoh yang memang sengaja gagal dikompilasi tidak diperlakukan sebagai kegagalan. */
  expectError?: boolean;
}) {
  if (state.status === "idle") return null;

  const summary =
    state.status === "done" ? summarizeExecution(state.execution, { expectError }) : undefined;
  const failed = state.status === "failed" || summary?.tone === "error";

  return (
    <section
      aria-live="polite"
      className={cn("overflow-hidden rounded-lg border bg-code", failed && "animate-shake")}
    >
      {state.status === "running" ? (
        <Header mood="working">
          <StatusBadge tone="pending">Mengompilasi dan menjalankan…</StatusBadge>
          <div aria-hidden className="cargo-bar mt-2.5" />
        </Header>
      ) : state.status === "failed" ? (
        <Header mood="sad">
          <StatusBadge tone="error">{state.error}</StatusBadge>
        </Header>
      ) : (
        summary && (
          <Header hint={summary.hint} mood={MOOD[summary.tone]}>
            <StatusBadge tone={summary.tone}>{summary.label}</StatusBadge>
          </Header>
        )
      )}
      <OutputBody state={state} />
    </section>
  );
}

function OutputBody({ state }: { state: RunState }) {
  if (state.status !== "done") return null;
  const { stdout, stderr } = state.execution;

  return (
    <div className="divide-y">
      {stdout && (
        <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap">
          {stdout
            .replace(/\n$/, "")
            .split("\n")
            .map((line, index) => (
              <span
                key={index}
                className="animate-line-in block min-h-[1lh]"
                style={{ "--i": index } as CSSProperties}
              >
                {line}
              </span>
            ))}
        </pre>
      )}
      {stderr && <Diagnostics text={stderr} />}
      {!stdout && !stderr && (
        <p className="px-4 py-3 text-sm text-muted-foreground">
          Program selesai tanpa mencetak apa pun.
        </p>
      )}
    </div>
  );
}

function Header({
  children,
  hint,
  mood,
}: {
  children: ReactNode;
  hint?: string;
  mood: FerrisMood;
}) {
  return (
    <header className="flex items-center gap-3 border-b px-4 py-2.5">
      <div className="min-w-0 flex-1">
        {children}
        {hint && <p className="mt-1 text-[0.8125rem] text-muted-foreground">{hint}</p>}
      </div>
      {/* key: ganti ekspresi berarti animasi (lompat, tanda tanya) diputar ulang dari awal. */}
      <Ferris key={mood} mood={mood} className="w-12 shrink-0 sm:w-14" />
    </header>
  );
}
