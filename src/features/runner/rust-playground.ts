import "server-only";
import { getEnv } from "@/lib/env";
import { requestExecution } from "./lib/playground-client";
import type { Execution, RunMode } from "./types";

export class RunnerUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("Layanan kompilator Rust sedang tidak bisa dihubungi. Coba lagi sebentar lagi.", {
      cause,
    });
    this.name = "RunnerUnavailableError";
  }
}

/**
 * Menjalankan kode lewat API resmi Rust Playground (play.rust-lang.org).
 * Semua eksekusi kode di aplikasi lewat fungsi ini, sehingga mudah diganti
 * dengan sandbox sendiri di kemudian hari.
 */
export async function executeRust(code: string, mode: RunMode): Promise<Execution> {
  try {
    return await requestExecution(getEnv().RUST_PLAYGROUND_URL, code, mode);
  } catch (error) {
    throw new RunnerUnavailableError(error);
  }
}
