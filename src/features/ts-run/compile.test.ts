// @vitest-environment node
import { allExercises } from "content-collections";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compile, execute } from "./compile";
import { gradeTs } from "./grade";

const libs = JSON.parse(readFileSync("public/ts-lib.json", "utf8")) as Record<string, string>;
const exercises = allExercises.filter((e) => e.kind === "ts").map((e) => [e.id, e] as const);

function attempt(code: string, check: string, tests: string) {
  const { diagnostics, js } = compile(libs, code, check);
  const output = diagnostics.length ? [] : execute(js).output;
  const failed = gradeTs(tests, { typeErrors: diagnostics.length, output }).filter(
    (t) => !t.passed,
  );
  return { diagnostics, output, failed };
}

describe("latihan TypeScript di materi", () => {
  it.each(exercises)("%s: solusinya lulus", (_, e) => {
    const result = attempt(e.solution, e.check, e.tests);
    expect(result.failed, JSON.stringify(result)).toEqual([]);
  });

  it.each(exercises)("%s: kode awal belum lulus", (_, e) => {
    expect(attempt(e.starter, e.check, e.tests).failed).not.toEqual([]);
  });
});
