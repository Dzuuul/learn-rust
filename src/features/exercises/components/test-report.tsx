import { CheckIcon, XIcon } from "lucide-react";
import { Diagnostics } from "@/features/runner/components/diagnostics";
import { StatusBadge } from "@/features/runner/components/status-badge";
import { cn } from "@/lib/utils";
import type { ExerciseCheck } from "../types";

export function TestReport({ report }: { report: ExerciseCheck }) {
  return (
    <section aria-live="polite" className="overflow-hidden rounded-lg border bg-code">
      <header className="border-b px-4 py-2.5">
        <StatusBadge tone={report.passed ? "success" : "error"}>{headline(report)}</StatusBadge>
        {!report.compiled && (
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">
            Test belum bisa dijalankan karena kodenya belum lolos kompilasi. Perbaiki error di bawah
            dulu.
          </p>
        )}
      </header>

      {report.tests.length > 0 && (
        <ul className="space-y-1 px-4 py-3 text-sm">
          {report.tests.map((test) => (
            <li key={test.name} className="flex items-center gap-2">
              {test.passed ? (
                <CheckIcon className="size-4 text-verdigris" aria-label="lulus" />
              ) : (
                <XIcon className="size-4 text-oxide" aria-label="gagal" />
              )}
              <span className={cn(!test.passed && "font-semibold")}>{test.name}</span>
            </li>
          ))}
        </ul>
      )}

      {report.failureDetails && <Diagnostics text={report.failureDetails} className="border-t" />}
      {report.compilerOutput && <Diagnostics text={report.compilerOutput} />}
    </section>
  );
}

function headline(report: ExerciseCheck): string {
  if (!report.compiled) return "Gagal dikompilasi";
  if (report.passed) return `Semua test lulus (${report.passedCount}/${report.tests.length})`;
  return `${report.failedCount} dari ${report.tests.length} test gagal`;
}
