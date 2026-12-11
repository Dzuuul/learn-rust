"use client";

import { PencilIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useRunner } from "../hooks/use-runner";
import { LazyCodeEditor } from "./lazy-code-editor";
import { RunOutput } from "./run-output";

/**
 * Dipakai lewat MDX: blok ```rust run```. `children` adalah blok kode yang sudah
 * di-highlight di server; editor baru dimuat ketika pembaca memilih "Ubah kode".
 * `expectError` berasal dari penanda ```rust run expect-error```.
 */
export function RunnableCode({
  code,
  expectError = false,
  children,
}: {
  code: string;
  expectError?: boolean;
  children: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  const [source, setSource] = useState(code);
  const { state, run, running } = useRunner();

  function reset() {
    setSource(code);
    setEditing(false);
  }

  return (
    <div className="space-y-2">
      {editing ? (
        <LazyCodeEditor
          value={source}
          onChange={setSource}
          onRun={() => run(source)}
          label="Contoh kode Rust"
          minHeight="8rem"
        />
      ) : (
        children
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button size="sm" onClick={() => run(source)} disabled={running}>
          <PlayIcon />
          {running ? "Menjalankan…" : "Jalankan"}
        </Button>
        {editing ? (
          <Button size="sm" variant="ghost" onClick={reset}>
            <RotateCcwIcon />
            Kembalikan contoh asli
          </Button>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
            <PencilIcon />
            Ubah kode
          </Button>
        )}
      </div>
      <RunOutput state={state} expectError={expectError} />
    </div>
  );
}
