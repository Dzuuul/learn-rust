import { allExercises } from "content-collections";
import { describe, expect, it } from "vitest";
import { gradeRedis } from "./grade";
import { createRedis } from "./redis";

const output = (script: string) => createRedis()(script).map((line) => line.output);

describe("simulator Redis", () => {
  it("membalas seperti redis-cli", () => {
    expect(output('SET a "halo dunia"\nGET a\nINCR n\nGET x')).toEqual([
      "OK",
      '"halo dunia"',
      "(integer) 1",
      "(nil)",
    ]);
  });

  it("menghapus key yang kedaluwarsa", () => {
    expect(output("SET a 1 EX 10\nTTL a\n@tunggu 11\nTTL a\nGET a")).toEqual([
      "OK",
      "(integer) 10",
      "",
      "(integer) -2",
      "(nil)",
    ]);
  });

  it("mengurutkan sorted set dan menolak tipe yang salah", () => {
    const lines = output("ZADD s 5 a 9 b\nZRANGE s 0 -1 REV WITHSCORES\nGET s\nCONSTRUCTOR x");
    expect(lines[1]).toBe('1) "b"\n2) "9"\n3) "a"\n4) "5"');
    expect(lines[2]).toMatch(/WRONGTYPE/);
    expect(lines[3]).toMatch(/unknown command/);
  });
});

describe("latihan Redis di materi", () => {
  const exercises = allExercises.filter((e) => e.kind === "redis").map((e) => [e.id, e] as const);

  it.each(exercises)("%s: solusinya lulus tanpa error", (_, e) => {
    const run = createRedis();
    run(e.starter);
    expect(run(e.solution).filter((line) => line.error)).toEqual([]);
    const tests = gradeRedis(e.starter, e.check, e.solution, e.solution);
    expect(tests.length).toBeGreaterThan(0);
    expect(tests.every((t) => t.passed)).toBe(true);
  });

  it.each(exercises)("%s: tanpa jawaban tidak lulus", (_, e) => {
    expect(gradeRedis(e.starter, e.check, e.solution, "").every((t) => t.passed)).toBe(false);
  });
});
