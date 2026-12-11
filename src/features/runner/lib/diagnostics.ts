import type { Execution } from "../types";

export type LineKind = "error" | "warning" | "note" | "location" | "marker" | "source" | "plain";

const GUTTER = /^\s*\d*\s*\|/;

/** Mengelompokkan baris output rustc agar bisa diwarnai seperti di terminal. */
export function classifyLine(line: string): LineKind {
  const text = line.trimStart();
  if (/^error(\[E\d{4}\])?:/.test(text)) return "error";
  if (/^warning(\[\w+\])?:/.test(text)) return "warning";
  if (/^(=\s*)?(note|help)(\[\w+\])?:/.test(text)) return "note";
  if (text.startsWith("-->") || text.startsWith(":::")) return "location";
  if (GUTTER.test(line)) {
    const afterGutter = line.slice(line.indexOf("|") + 1);
    return /^\s*[\^\-~|_]+(\s|$)/.test(afterGutter) && /[\^\-]/.test(afterGutter)
      ? "marker"
      : "source";
  }
  return "plain";
}

/** "8 |     let x = 1;" -> { gutter: "8 |", rest: "     let x = 1;" } */
export function splitGutter(line: string): { gutter: string; rest: string } {
  const end = line.indexOf("|") + 1;
  return { gutter: line.slice(0, end), rest: line.slice(end) };
}

export type ExecutionSummary = {
  /** "expected": gagal dikompilasi, dan memang itu yang ingin diperlihatkan contohnya. */
  tone: "success" | "error" | "warning" | "expected";
  label: string;
  hint?: string;
};

export function summarizeExecution(
  { success, stderr }: Execution,
  { expectError = false }: { expectError?: boolean } = {},
): ExecutionSummary {
  if (success) {
    const fixed = expectError
      ? "Contoh ini tadinya sengaja dibuat salah, dan kamu berhasil memperbaikinya."
      : undefined;
    return /^warning/m.test(stderr)
      ? { tone: "warning", label: "Berhasil, dengan peringatan dari kompilator", hint: fixed }
      : { tone: "success", label: "Berhasil dijalankan", hint: fixed };
  }
  if (/^error(\[E\d{4}\])?:/m.test(stderr)) {
    if (expectError) {
      return {
        tone: "expected",
        label: "Gagal dikompilasi (memang disengaja)",
        hint: "Contoh ini sengaja dibuat salah supaya kamu bisa membaca pesan error-nya. Setelah paham penyebabnya, pilih Ubah kode dan coba perbaiki.",
      };
    }
    return {
      tone: "error",
      label: "Gagal dikompilasi",
      hint: "Baca pesan error dari atas. Baris --> menunjukkan file dan nomor baris, tanda ^ menunjuk bagian kode yang bermasalah.",
    };
  }
  if (stderr.includes("panicked at")) {
    return {
      tone: "error",
      label: "Program panik saat berjalan",
      hint: "Kode berhasil dikompilasi, tetapi berhenti di tengah jalan. Pesan panic menjelaskan penyebabnya.",
    };
  }
  return { tone: "error", label: "Program berhenti dengan error" };
}
