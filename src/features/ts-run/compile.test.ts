// @vitest-environment node
import { allExercises } from "content-collections";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { compile, execute, transpileJsx } from "./compile";
import { gradeTs } from "./grade";
import { reactScope } from "./react-scope";

const libs = JSON.parse(readFileSync("public/ts-lib.json", "utf8")) as Record<string, string>;
const exercises = allExercises
  .filter((e) => e.kind === "ts" || e.kind === "react")
  .map((e) => [e.id, e] as const);

function attempt({ kind, check, tests }: (typeof allExercises)[number], code: string) {
  const react = kind === "react";
  const { diagnostics, js } = react
    ? transpileJsx(`${code}\n${check}`)
    : compile(libs, code, check);
  const scope = react ? { ...reactScope, render: renderToStaticMarkup } : undefined;
  const output = diagnostics.length ? [] : execute(js, scope).output;
  const failed = gradeTs(tests, { typeErrors: diagnostics.length, output }).filter(
    (t) => !t.passed,
  );
  return { diagnostics, output, failed };
}

describe("latihan TypeScript dan React di materi", () => {
  it.each(exercises)("%s: solusinya lulus", (_, e) => {
    const result = attempt(e, e.solution);
    expect(result.failed, JSON.stringify(result)).toEqual([]);
  });

  it.each(exercises)("%s: kode awal belum lulus", (_, e) => {
    expect(attempt(e, e.starter).failed).not.toEqual([]);
  });
});
