"use server";

import { refresh } from "next/cache";
import { getDb } from "@/db";
import { exerciseSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { getExercise } from "@/features/curriculum/content";
import { recordActivity } from "@/features/progress/record-activity";
import type { RewardGain } from "@/features/rewards/lib/gain";
import { trackReward } from "@/features/rewards/queries";
import { allowExecution, codeSchema, RATE_LIMIT_MESSAGE } from "@/features/runner/guard";
import { parseTestOutput } from "@/features/runner/lib/parse-test-output";
import { executeRust, RunnerUnavailableError } from "@/features/runner/rust-playground";
import type { ActionResult } from "@/lib/action-result";
import type { CheckedExercise, ExerciseCheck } from "./types";

const NOT_FOUND = "Latihan tidak ditemukan.";

/** Menggabungkan kode pengguna dengan test tersembunyi lalu menjalankan `cargo test`. */
export async function checkExercise(
  exerciseId: string,
  code: string,
): Promise<ActionResult<CheckedExercise>> {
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
  let reward: RewardGain | null = null;
  if (user) {
    reward = await trackReward(user.id, async () => {
      await getDb()
        .insert(exerciseSubmissions)
        .values({ userId: user.id, exerciseId, code: parsed.data, passed: report.passed });
      await recordActivity(user.id);
    });
    // Chip XP di header ikut diperbarui.
    if (reward.gained > 0) refresh();
  }

  return { ok: true, data: { ...report, reward } };
}

export async function revealSolution(exerciseId: string): Promise<ActionResult<string>> {
  const exercise = getExercise(exerciseId);
  if (!exercise) return { ok: false, error: NOT_FOUND };
  return { ok: true, data: exercise.solution };
}
