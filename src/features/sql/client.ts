import { createWorkerClient } from "@/features/runner/worker-client";
import type { SqlRequest, SqlResponse } from "./sql.worker";

/** Pemanggilan pertama mengunduh database (sekitar 5 MB), setelah itu tersimpan di cache browser. */
export const runSqlInBrowser = createWorkerClient<Omit<SqlRequest, "id">, SqlResponse>(
  () => new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" }),
  {
    timeoutMs: 60_000,
    loadError: "Database gagal dimuat. Muat ulang halaman lalu coba lagi.",
    timeoutError: "Query terlalu lama dan dihentikan. Periksa apakah ada rekursi tanpa akhir.",
  },
);
