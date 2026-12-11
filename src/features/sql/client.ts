import type { SqlRequest, SqlResponse } from "./sql.worker";

let worker: Worker | null = null;
let nextId = 0;

const TIMEOUT_MS = 60_000;

/**
 * Menjalankan SQL di web worker agar query yang macet tidak membekukan halaman.
 * Pemanggilan pertama mengunduh database (sekitar 5 MB), setelah itu tersimpan di cache browser.
 */
export function runInBrowser(setup: string, query: string): Promise<SqlResponse> {
  worker ??= new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" });
  const current = worker;
  const id = ++nextId;

  return new Promise((resolve) => {
    const finish = (response: SqlResponse) => {
      clearTimeout(timer);
      current.removeEventListener("message", onMessage);
      current.removeEventListener("error", onError);
      resolve(response);
    };
    const fail = (error: string) => {
      current.terminate();
      if (worker === current) worker = null;
      finish({ id, ok: false, error });
    };
    const onMessage = (event: MessageEvent<SqlResponse>) => {
      if (event.data.id === id) finish(event.data);
    };
    const onError = () => fail("Database gagal dimuat. Muat ulang halaman lalu coba lagi.");
    const timer = setTimeout(
      () => fail("Query terlalu lama dan dihentikan. Periksa apakah ada rekursi tanpa akhir."),
      TIMEOUT_MS,
    );
    current.addEventListener("message", onMessage);
    current.addEventListener("error", onError);
    current.postMessage({ id, setup, query } satisfies SqlRequest);
  });
}
