"use client";

import { CheckIcon, XIcon } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { celebrate } from "@/features/motion/lib/celebrate";
import { Diagnostics } from "@/features/runner/components/diagnostics";
import { StatusBadge } from "@/features/runner/components/status-badge";
import { cn } from "@/lib/utils";
import type { ExerciseCheck } from "../types";

export function TestReport({ report }: { report: ExerciseCheck }) {
  const stamp = useRef<HTMLSpanElement>(null);

  // Setiap hasil pemeriksaan baru adalah objek baru, jadi perayaan hanya sekali per percobaan.
  useEffect(() => {
    if (report.passed && stamp.current) celebrate(stamp.current, 40);
  }, [report]);

  return (
    <section
      aria-live="polite"
      className={cn("overflow-hidden rounded-lg border bg-code", !report.passed && "animate-shake")}
    >
      <header className="relative border-b px-4 py-2.5">
        <StatusBadge tone={report.passed ? "success" : "error"}>{headline(report)}</StatusBadge>
        {report.passed && (
          <span
            ref={stamp}
            aria-hidden
            className="stamp absolute top-1/2 right-4 -mt-4 text-xl text-verdigris"
          >
            LULUS
          </span>
        )}
        {!report.compiled && (
          <p className="mt-1 text-[0.8125rem] text-muted-foreground">
            Test belum bisa dijalankan karena kodenya belum lolos kompilasi. Perbaiki error di bawah
            dulu.
          </p>
        )}
      </header>

      {report.tests.length > 0 && (
        <ul className="space-y-1 px-4 py-3 text-sm">
          {report.tests.map((test, index) => (
            <li
              key={test.name}
              className="animate-line-in flex items-center gap-2"
              style={{ "--i": index * 2 } as CSSProperties}
            >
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
