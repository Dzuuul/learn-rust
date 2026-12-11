import type { TestCase } from "@/features/runner/types";
import { createRedis } from "./redis";

/** Balasan perintah `check` sesudah `setup` lalu jawaban dijalankan. */
function replies(setup: string, answer: string, check: string) {
  const run = createRedis();
  run(setup);
  run(answer);
  return run(check).filter((line) => !line.input.startsWith("@"));
}

/** Dinilai dari keadaan akhir: balasan pemeriksaan harus sama dengan milik contoh solusi. */
export function gradeRedis(
  setup: string,
  check: string,
  solution: string,
  attempt: string,
): TestCase[] {
  const expected = replies(setup, solution, check);
  const actual = replies(setup, attempt, check);
  return expected.map((line, i) => ({
    name: line.input,
    passed: actual[i].output === line.output,
  }));
}
