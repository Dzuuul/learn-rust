"use client";

import { useState } from "react";
import { runCode } from "../actions";
import type { Execution } from "../types";

export type RunState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; execution: Execution }
  | { status: "failed"; error: string };

export function useRunner() {
  const [state, setState] = useState<RunState>({ status: "idle" });

  async function run(code: string) {
    setState({ status: "running" });
    try {
      const result = await runCode(code);
      setState(
        result.ok
          ? { status: "done", execution: result.data }
          : { status: "failed", error: result.error },
      );
    } catch {
      setState({ status: "failed", error: "Koneksi ke server terputus. Coba lagi." });
    }
  }

  return { state, run, running: state.status === "running" };
}
