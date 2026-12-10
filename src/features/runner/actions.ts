"use server";

import { allowExecution, codeSchema, RATE_LIMIT_MESSAGE } from "./guard";
import { executeRust, RunnerUnavailableError } from "./rust-playground";
import type { ActionResult } from "@/lib/action-result";
import type { Execution } from "./types";

export async function runCode(code: string): Promise<ActionResult<Execution>> {
  const parsed = codeSchema.safeParse(code);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

  if (!(await allowExecution())) return { ok: false, error: RATE_LIMIT_MESSAGE };

  try {
    return { ok: true, data: await executeRust(parsed.data, "run") };
  } catch (error) {
    if (error instanceof RunnerUnavailableError) return { ok: false, error: error.message };
    throw error;
  }
}
