"use server";

import { refresh } from "next/cache";
import { getDb } from "@/db";
import { exerciseSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { type Exercise, getExercise } from "@/features/curriculum/content";
import { gradeGit } from "@/features/git-sim/grade";
import { commandLines, MAX_COMMANDS } from "@/features/git-sim/repo";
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
async function checkRust(exercise: Exercise, code: string): Promise<ExerciseCheck> {
  const execution = await executeRust(`${code}\n\n${exercise.tests}`, "test");
  const tests = parseTestOutput(execution);
  return {
    ...tests,
    passed: tests.compiled && tests.failedCount === 0 && tests.passedCount > 0,
    compilerOutput: tests.compiled ? "" : execution.stderr,
  };
}

/** Perintah git pelajar dijalankan ulang di simulator, lalu keadaan akhirnya dibandingkan. */
function checkGit(exercise: Exercise, commands: string): ExerciseCheck {
  const tests = gradeGit(exercise.starter, exercise.solution, commands);
  const failedCount = tests.filter((t) => !t.passed).length;
  return {
    compiled: true,
    tests,
    passedCount: tests.length - failedCount,
    failedCount,
    failureDetails: "",
    passed: failedCount === 0,
    compilerOutput: "",
  };
}

export async function checkExercise(
  exerciseId: string,
  code: string,
): Promise<ActionResult<CheckedExercise>> {
  const exercise = getExercise(exerciseId);
  if (!exercise) return { ok: false, error: NOT_FOUND };

  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (exercise.kind === "git" && commandLines(parsed.data).length > MAX_COMMANDS) {
    return { ok: false, error: `Maksimal ${MAX_COMMANDS} perintah. Mulai ulang latihannya.` };
  }

  if (!(await allowExecution())) return { ok: false, error: RATE_LIMIT_MESSAGE };

  let report: ExerciseCheck;
  try {
    report =
      exercise.kind === "git"
        ? checkGit(exercise, parsed.data)
        : await checkRust(exercise, parsed.data);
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
