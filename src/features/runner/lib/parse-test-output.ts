import type { Execution, TestReport } from "../types";

const TEST_LINE = /^test (\S+) \.\.\. (ok|FAILED)$/;

/** `tests::menjumlahkan_dua_angka` -> `menjumlahkan dua angka` */
export function humanizeTestName(name: string): string {
  const last = name.split("::").at(-1) ?? name;
  return last.replaceAll("_", " ");
}

export function parseTestOutput(execution: Execution): TestReport {
  const lines = execution.stdout.split("\n");
  const tests = lines.flatMap((line) => {
    const match = TEST_LINE.exec(line.trim());
    if (!match) return [];
    return [{ name: humanizeTestName(match[1]), passed: match[2] === "ok" }];
  });

  const compiled = /^running \d+ tests?$/m.test(execution.stdout);
  const passedCount = tests.filter((t) => t.passed).length;

  return {
    compiled,
    passedCount,
    failedCount: tests.length - passedCount,
    tests,
    failureDetails: extractFailureDetails(execution.stdout),
  };
}

function extractFailureDetails(stdout: string): string {
  const start = stdout.indexOf("failures:\n");
  if (start === -1) return "";

  const afterHeader = stdout.slice(start + "failures:\n".length);
  const end = afterHeader.indexOf("\nfailures:\n");
  const section = end === -1 ? afterHeader : afterHeader.slice(0, end);

  return section
    .split("\n")
    .filter((line) => !line.startsWith("note: run with `RUST_BACKTRACE=1`"))
    .join("\n")
    .trim();
}
