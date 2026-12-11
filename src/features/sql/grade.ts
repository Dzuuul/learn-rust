import { z } from "zod";
import type { TestCase } from "@/features/runner/types";

const rows = z.array(z.array(z.string().max(500)).max(30)).max(100);
const columns = z.array(z.string().max(100)).max(30);

/** Hasil yang diharapkan sebuah latihan (field `tests`, tidak pernah dikirim ke browser). */
const expectedSchema = z.object({
  /** true bila urutan baris ikut dinilai (soal meminta ORDER BY). */
  ordered: z.boolean().default(false),
  columns,
  rows,
});

/** Yang dikirim browser: SQL pelajar beserta hasil menjalankannya. */
export const submissionSchema = z.object({ sql: z.string().max(5000), columns, rows });

export type SqlSubmission = z.infer<typeof submissionSchema>;

export function parseExpected(tests: string) {
  return expectedSchema.parse(JSON.parse(tests));
}

export function gradeSql(
  tests: string,
  actual: Pick<SqlSubmission, "columns" | "rows">,
): TestCase[] {
  const expected = parseExpected(tests);
  const lower = (list: string[]) => JSON.stringify(list.map((c) => c.toLowerCase()));
  const normalize = (list: string[][]) => {
    const lines = list.map((row) => JSON.stringify(row));
    return JSON.stringify(expected.ordered ? lines : lines.sort());
  };
  const sameColumns = lower(actual.columns) === lower(expected.columns);

  return [
    { name: `Kolom: ${expected.columns.join(", ")}`, passed: sameColumns },
    {
      name: `Jumlah baris: ${expected.rows.length}`,
      passed: actual.rows.length === expected.rows.length,
    },
    {
      name: expected.ordered ? "Isi dan urutan baris sesuai" : "Isi baris sesuai",
      passed: sameColumns && normalize(actual.rows) === normalize(expected.rows),
    },
  ];
}
