"use server";

import { refresh } from "next/cache";
import { getDb } from "@/db";
import { exerciseSubmissions } from "@/db/schema";
import { getCurrentUser } from "@/features/auth/session";
import { type Exercise, getExercise } from "@/features/curriculum/content";
import { gradeRedis } from "@/features/redis-sim/grade";
import { gradeGit } from "@/features/git-sim/grade";
import { commandLines, MAX_COMMANDS } from "@/features/git-sim/repo";
import { recordActivity } from "@/features/progress/record-activity";
import type { RewardGain } from "@/features/rewards/lib/gain";
import { trackReward } from "@/features/rewards/queries";
import { allowExecution, codeSchema, RATE_LIMIT_MESSAGE } from "@/features/runner/guard";
import { parseTestOutput } from "@/features/runner/lib/parse-test-output";
import { executeRust, RunnerUnavailableError } from "@/features/runner/rust-playground";
import { gradeSql, submissionSchema } from "@/features/sql/grade";
import { gradeTs, tsSubmissionSchema } from "@/features/ts-run/grade";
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

/** Laporan untuk latihan yang dinilai tanpa kompilator (git dan SQL). */
function toReport(tests: ExerciseCheck["tests"]): ExerciseCheck {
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

/**
 * SQL, TypeScript, React, dan MongoDB dijalankan di browser pelajar (VPS tidak menjalankan kode mereka). Server
 * hanya membandingkan hasilnya dengan hasil yang diharapkan, yang tidak pernah dikirim ke browser.
 */
function checkBrowserRun(exercise: Exercise, payload: string): ExerciseCheck | null {
  try {
    const data: unknown = JSON.parse(payload);
    return toReport(
      exercise.kind !== "sql"
        ? gradeTs(exercise.tests, tsSubmissionSchema.parse(data))
        : gradeSql(exercise.tests, submissionSchema.parse(data)),
    );
  } catch {
    return null;
  }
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

  let report: ExerciseCheck | null;
  try {
    // Perintah git dijalankan ulang di simulator, lalu keadaan akhirnya dibandingkan.
    if (exercise.kind === "git") {
      report = toReport(gradeGit(exercise.starter, exercise.solution, parsed.data));
    } else if (exercise.kind === "redis") {
      const { starter, check, solution } = exercise;
      report = toReport(gradeRedis(starter, check, solution, parsed.data));
    } else if (exercise.kind !== "rust") {
      report = checkBrowserRun(exercise, parsed.data);
    } else {
      report = await checkRust(exercise, parsed.data);
    }
  } catch (error) {
    if (error instanceof RunnerUnavailableError) return { ok: false, error: error.message };
    throw error;
  }
  if (!report) return { ok: false, error: "Jawaban tidak bisa dibaca. Jalankan lagi kodemu." };
  const passed = report.passed;

  const user = await getCurrentUser();
  let reward: RewardGain | null = null;
  if (user) {
    reward = await trackReward(user.id, async () => {
      await getDb()
        .insert(exerciseSubmissions)
        .values({ userId: user.id, exerciseId, code: parsed.data, passed });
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
