"use server";

import { getDb } from "@/db";
import { exerciseSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { getExercise } from "@/features/curriculum/content";
import { recordActivity } from "@/features/progress/record-activity";
import { allowExecution, codeSchema, RATE_LIMIT_MESSAGE } from "@/features/runner/guard";
import { parseTestOutput } from "@/features/runner/lib/parse-test-output";
import { executeRust, RunnerUnavailableError } from "@/features/runner/rust-playground";
import type { ActionResult } from "@/lib/action-result";
import type { ExerciseCheck } from "./types";

const NOT_FOUND = "Latihan tidak ditemukan.";

/** Menggabungkan kode pengguna dengan test tersembunyi lalu menjalankan `cargo test`. */
export async function checkExercise(
  exerciseId: string,
  code: string,
): Promise<ActionResult<ExerciseCheck>> {
  const exercise = getExercise(exerciseId);
  if (!exercise) return { ok: false, error: NOT_FOUND };

  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  if (!(await allowExecution())) return { ok: false, error: RATE_LIMIT_MESSAGE };

  let report: ExerciseCheck;
  try {
    const execution = await executeRust(`${parsed.data}\n\n${exercise.tests}`, "test");
    const tests = parseTestOutput(execution);
    report = {
      ...tests,
      passed: tests.compiled && tests.failedCount === 0 && tests.passedCount > 0,
      compilerOutput: tests.compiled ? "" : execution.stderr,
    };
  } catch (error) {
    if (error instanceof RunnerUnavailableError) return { ok: false, error: error.message };
    throw error;
  }

  const user = await getCurrentUser();
  if (user) {
    await getDb()
      .insert(exerciseSubmissions)
      .values({ userId: user.id, exerciseId, code: parsed.data, passed: report.passed });
    await recordActivity(user.id);
  }

  return { ok: true, data: report };
}

export async function revealSolution(exerciseId: string): Promise<ActionResult<string>> {
  const exercise = getExercise(exerciseId);
  if (!exercise) return { ok: false, error: NOT_FOUND };
  return { ok: true, data: exercise.solution };
}
