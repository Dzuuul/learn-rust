import { PGlite, types } from "@electric-sql/pglite";

export type SqlResult = { columns: string[]; rows: string[][] };

/** Baris hasil yang disimpan; data latihan jauh lebih kecil dari ini. */
export const MAX_ROWS = 100;

/** Postgres sungguhan di dalam proses (WASM). Tanggal dibiarkan sebagai teks apa adanya. */
export function createDb(): Promise<PGlite> {
  const asText = (value: string) => value;
  return PGlite.create({
    parsers: { [types.DATE]: asText, [types.TIMESTAMP]: asText, [types.TIMESTAMPTZ]: asText },
  });
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

/** Mengosongkan database, menyiapkan data latihan, lalu menjalankan SQL pelajar. */
export async function runSql(db: PGlite, setup: string, query: string): Promise<SqlResult> {
  // ROLLBACK membereskan transaksi yang mungkin ditinggalkan percobaan sebelumnya.
  await db.exec("ROLLBACK; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; RESET ALL;");
  await db.exec(setup);
  const results = await db.exec(query, { rowMode: "array" });
  const last = results.findLast((result) => result.fields.length > 0);
  return {
    columns: last?.fields.map((field) => field.name) ?? [],
    rows: (last?.rows ?? [])
      .slice(0, MAX_ROWS)
      .map((row) => (row as unknown as unknown[]).map(toText)),
  };
}
