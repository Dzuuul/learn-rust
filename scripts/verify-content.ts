/**
 * Memverifikasi konten terhadap kompilator Rust sungguhan:
 *  - solusi setiap latihan harus lulus semua test tersembunyi,
 *  - kode awal (starter) tidak boleh langsung lulus,
 *  - setiap blok ```rust run``` harus berhasil, kecuali ditandai `expect-error`,
 *  - setiap blok ```rust test``` harus lulus `cargo test`.
 *
 * Pemakaian:
 *   pnpm content:verify [filter]
 *   pnpm content:verify --root drafts/modules [filter]
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { parse as parseYaml } from "yaml";
import { parseTestOutput } from "../src/features/runner/lib/parse-test-output";
import { requestExecution } from "../src/features/runner/lib/playground-client";

const BASE_URL = process.env.RUST_PLAYGROUND_URL ?? "https://play.rust-lang.org";
const CONCURRENCY = 2;
const TIMEOUT_MS = 60_000;

const { values, positionals } = parseArgs({
  options: { root: { type: "string", default: "content/courses/rust/modules" } },
  allowPositionals: true,
});
const ROOT = values.root;
const filter = positionals[0];

type Check = { label: string; run: () => Promise<string | null> };
type ExerciseFile = { starter: string; tests: string; solution: string };

/** `null` jika semua test lulus, selain itu pesan penyebabnya. */
async function testProblem(code: string): Promise<string | null> {
  const execution = await requestExecution(BASE_URL, code, "test", TIMEOUT_MS);
  const report = parseTestOutput(execution);
  if (report.compiled && report.failedCount === 0 && report.passedCount > 0) return null;
  return execution.stderr || report.failureDetails || execution.stdout || "tidak ada test";
}

function exerciseChecks(moduleDir: string): Check[] {
  const dir = join(ROOT, moduleDir, "exercises");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((file) => file.endsWith(".yaml"))
    .flatMap((file) => {
      const exercise = parseYaml(readFileSync(join(dir, file), "utf8")) as ExerciseFile;
      const label = `latihan ${moduleDir}/${file}`;
      return [
        {
          label: `${label}: solusi lulus`,
          run: () => testProblem(`${exercise.solution}\n\n${exercise.tests}`),
        },
        {
          label: `${label}: starter belum lulus`,
          run: async () =>
            (await testProblem(`${exercise.starter}\n\n${exercise.tests}`))
              ? null
              : "kode awal sudah lulus semua test",
        },
      ];
    });
}

const CODE_BLOCK = /```rust ([^\n]*\b(?:run|test)\b[^\n]*)\n([\s\S]*?)\n```/g;

function snippetChecks(moduleDir: string): Check[] {
  const dir = join(ROOT, moduleDir);
  return readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .flatMap((file) => {
      const source = readFileSync(join(dir, file), "utf8");
      return [...source.matchAll(CODE_BLOCK)].map(([, meta, code], index) => {
        const expectError = /\bexpect-error\b/.test(meta);
        const testMode = /\btest\b/.test(meta);
        return {
          label: `${moduleDir}/${file} contoh #${index + 1}${testMode ? " (test)" : ""}${expectError ? " (harus error)" : ""}`,
          run: async () => {
            const problem = testMode
              ? await testProblem(code)
              : await requestExecution(BASE_URL, code, "run", TIMEOUT_MS).then((e) =>
                  e.success ? null : e.stderr,
                );
            if (expectError) return problem ? null : "seharusnya gagal, tetapi berhasil";
            return problem;
          },
        };
      });
    });
}

async function main() {
  const checks = readdirSync(ROOT)
    .flatMap((moduleDir) => [...exerciseChecks(moduleDir), ...snippetChecks(moduleDir)])
    .filter((check) => !filter || check.label.includes(filter));
  const failures: { label: string; detail: string }[] = [];
  let cursor = 0;

  async function worker() {
    while (cursor < checks.length) {
      const check = checks[cursor++];
      try {
        const problem = await check.run();
        console.log(`${problem ? "✗" : "✓"} ${check.label}`);
        if (problem) failures.push({ label: check.label, detail: problem });
      } catch (error) {
        console.log(`! ${check.label}`);
        failures.push({ label: check.label, detail: String(error) });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(`\n${checks.length - failures.length}/${checks.length} pemeriksaan lulus.`);
  for (const failure of failures) console.log(`\n--- ${failure.label}\n${failure.detail}`);
  process.exit(failures.length ? 1 : 0);
}

main();
