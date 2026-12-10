import { cleanStderr } from "./clean-output";
import type { Execution, RunMode } from "../types";

type PlaygroundResponse = {
  success: boolean;
  stdout: string;
  stderr: string;
};

/**
 * Klien HTTP untuk API `/execute` Rust Playground. Tidak bergantung pada Next.js
 * sehingga bisa dipakai juga oleh skrip verifikasi konten.
 */
export async function requestExecution(
  baseUrl: string,
  code: string,
  mode: RunMode,
  timeoutMs = 20_000,
): Promise<Execution> {
  const response = await fetch(`${baseUrl}/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      channel: "stable",
      mode: "debug",
      edition: "2024",
      crateType: "bin",
      tests: mode === "test",
      backtrace: false,
      code,
    }),
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });

  if (!response.ok) throw new Error(`Rust Playground membalas HTTP ${response.status}`);

  const body = (await response.json()) as PlaygroundResponse;
  return { success: body.success, stdout: body.stdout, stderr: cleanStderr(body.stderr) };
}
