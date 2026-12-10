import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { summarizeExecution } from "../lib/diagnostics";
import type { RunState } from "../hooks/use-runner";
import { Diagnostics } from "./diagnostics";
import { StatusBadge } from "./status-badge";

export function RunOutput({ state }: { state: RunState }) {
  if (state.status === "idle") return null;

  const failed =
    state.status === "failed" ||
    (state.status === "done" && summarizeExecution(state.execution).tone === "error");

  return (
    <section
      aria-live="polite"
      className={cn("overflow-hidden rounded-lg border bg-code", failed && "animate-shake")}
    >
      <OutputHeader state={state} />
      <OutputBody state={state} />
    </section>
  );
}

function OutputHeader({ state }: { state: Exclude<RunState, { status: "idle" }> }) {
  if (state.status === "running") {
    return (
      <Header>
        <StatusBadge tone="pending">Mengompilasi dan menjalankan…</StatusBadge>
        <div aria-hidden className="cargo-bar mt-2.5" />
      </Header>
    );
  }
  if (state.status === "failed") {
    return (
      <Header>
        <StatusBadge tone="error">{state.error}</StatusBadge>
      </Header>
    );
  }

  const summary = summarizeExecution(state.execution);
  return (
    <Header hint={summary.hint}>
      <StatusBadge tone={summary.tone}>{summary.label}</StatusBadge>
    </Header>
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

function Header({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <header className="border-b px-4 py-2.5">
      {children}
      {hint && <p className="mt-1 text-[0.8125rem] text-muted-foreground">{hint}</p>}
    </header>
  );
}
