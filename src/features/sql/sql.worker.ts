import { createDb, runSql } from "./run";

export type SqlRequest = { id: number; setup: string; query: string; check: string };
export type SqlResponse = { id: number } & (
  { ok: true; columns: string[]; rows: string[][] } | { ok: false; error: string }
);

let db: ReturnType<typeof createDb> | undefined;
// Permintaan dikerjakan satu per satu: semuanya memakai database yang sama.
let queue = Promise.resolve();

self.onmessage = (event: MessageEvent<SqlRequest>) => {
  const { id, setup, query, check } = event.data;
  queue = queue.then(async () => {
    try {
      db ??= createDb();
      const result = await runSql(await db, setup, query, check);
      self.postMessage({ id, ok: true, ...result } satisfies SqlResponse);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      self.postMessage({ id, ok: false, error: message } satisfies SqlResponse);
    }
  });
};
