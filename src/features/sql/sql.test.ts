// @vitest-environment node
import { allExercises } from "content-collections";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { gradeSql } from "./grade";
import { createDb, runSql } from "./run";

const exercises = allExercises.filter((e) => e.kind === "sql");

describe("latihan SQL di materi", () => {
  let db: Awaited<ReturnType<typeof createDb>>;
  beforeAll(async () => {
    db = await createDb();
  }, 60_000);
  afterAll(() => db.close());

  it.each(exercises.map((e) => [e.id, e] as const))(
    "%s: solusinya menghasilkan jawaban yang diharapkan",
    async (_, exercise) => {
      const { starter, solution, check } = exercise;
      const result = await runSql(db, starter, solution, check);
      const failed = gradeSql(exercise.tests, result).filter((t) => !t.passed);
      expect(failed, JSON.stringify(result)).toEqual([]);
    },
  );

  it("menolak jawaban yang salah dan membersihkan sisa percobaan sebelumnya", async () => {
    await runSql(db, "CREATE TABLE sisa (x int)", "BEGIN; INSERT INTO sisa VALUES (1)");
    const exercise = exercises.find((e) => e.id === "sql/query-dasar/daftar-harga")!;
    const wrong = await runSql(db, exercise.starter, "SELECT nama FROM produk LIMIT 1");
    expect(gradeSql(exercise.tests, wrong).some((t) => !t.passed)).toBe(true);
    await expect(runSql(db, "SELECT 1", "SELECT * FROM sisa")).rejects.toThrow(/sisa/);
  });
});
