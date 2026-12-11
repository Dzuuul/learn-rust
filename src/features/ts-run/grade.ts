import { z } from "zod";
import type { TestCase } from "@/features/runner/types";

/** Yang dikirim browser: kode pelajar beserta hasil kompilasi dan menjalankannya. */
export const tsSubmissionSchema = z.object({
  code: z.string().max(5000),
  typeErrors: z.number().int().min(0),
  output: z.array(z.string().max(500)).max(100),
});

/** `tests` berisi output yang diharapkan, satu `console.log` per baris. */
export function gradeTs(
  tests: string,
  actual: { typeErrors: number; output: string[] },
): TestCase[] {
  const expected = tests.trimEnd().split("\n");
  return [
    { name: "Kode berhasil dikompilasi", passed: actual.typeErrors === 0 },
    {
      name: `Jumlah baris output: ${expected.length}`,
      passed: actual.output.length === expected.length,
    },
    {
      name: "Isi output sesuai",
      passed: JSON.stringify(actual.output) === JSON.stringify(expected),
    },
  ];
}
