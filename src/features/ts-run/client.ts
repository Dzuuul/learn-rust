import { createWorkerClient } from "@/features/runner/worker-client";
import type { TsRequest, TsResponse } from "./ts.worker";

const run = createWorkerClient<Omit<TsRequest, "id">, TsResponse>(
  () => new Worker(new URL("./ts.worker.ts", import.meta.url), { type: "module" }),
  {
    timeoutMs: 30_000,
    loadError: "Compiler gagal dimuat. Muat ulang halaman lalu coba lagi.",
    timeoutError: "Program terlalu lama dan dihentikan. Periksa apakah ada loop tanpa akhir.",
  },
);

export function runTsInBrowser(mode: TsRequest["mode"], code: string, check: string) {
  const libUrl = new URL("/ts-lib.json", location.href).href;
  return run({ mode, libUrl, code, check });
}
