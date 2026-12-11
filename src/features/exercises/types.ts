import type { RewardGain } from "@/features/rewards/lib/gain";
import type { TestReport } from "@/features/runner/types";

export type ExerciseCheck = TestReport & {
  /** true jika kode terkompilasi dan semua test lulus. */
  passed: boolean;
  /** Pesan kompilator, hanya diisi jika kode gagal dikompilasi. */
  compilerOutput: string;
};

/** Hasil pemeriksaan di server; `reward` null bila pelajar belum masuk. */
export type CheckedExercise = ExerciseCheck & { reward: RewardGain | null };
