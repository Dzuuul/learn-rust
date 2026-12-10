import { summarizeExecution } from "../lib/diagnostics";
import type { RunState } from "../hooks/use-runner";
import { Diagnostics } from "./diagnostics";
import { StatusBadge } from "./status-badge";

export function RunOutput({ state }: { state: RunState }) {
  if (state.status === "idle") return null;

  return (
    <section aria-live="polite" className="overflow-hidden rounded-lg border bg-code">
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
          {stdout}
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

function Header({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <header className="border-b px-4 py-2.5">
      {children}
      {hint && <p className="mt-1 text-[0.8125rem] text-muted-foreground">{hint}</p>}
    </header>
  );
}
