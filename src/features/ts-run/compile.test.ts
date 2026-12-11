// @vitest-environment node
import { allExercises } from "content-collections";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { compile, execute, transpileJsx } from "./compile";
import { gradeTs } from "./grade";
import { mongoScope } from "./mongo-scope";
import { reactScope } from "./react-scope";

const libs = JSON.parse(readFileSync("public/ts-lib.json", "utf8")) as Record<string, string>;
const exercises = allExercises
  .filter((e) => e.kind === "ts" || e.kind === "react" || e.kind === "mongo")
  .map((e) => [e.id, e] as const);

async function attempt({ kind, check, tests }: (typeof allExercises)[number], code: string) {
  const { diagnostics, js } =
    kind === "ts" ? compile(libs, code, check) : transpileJsx(`${code}\n${check}`);
  const scopes = { react: { ...reactScope, render: renderToStaticMarkup }, mongo: mongoScope };
  const scope = kind === "react" || kind === "mongo" ? scopes[kind] : undefined;
  const output = diagnostics.length ? [] : (await execute(js, scope)).output;
  const failed = gradeTs(tests, { typeErrors: diagnostics.length, output }).filter(
    (t) => !t.passed,
  );
  return { diagnostics, output, failed };
}

describe("latihan TypeScript, React, dan MongoDB di materi", () => {
  it.each(exercises)("%s: solusinya lulus", async (_, e) => {
    const result = await attempt(e, e.solution);
    expect(result.failed, JSON.stringify(result)).toEqual([]);
  });

  it.each(exercises)("%s: kode awal belum lulus", async (_, e) => {
    expect((await attempt(e, e.starter)).failed).not.toEqual([]);
  });
});
