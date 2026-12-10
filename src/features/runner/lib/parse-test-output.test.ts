import { describe, expect, it } from "vitest";
import { humanizeTestName, parseTestOutput } from "./parse-test-output";

const FAILING_STDOUT = `
running 2 tests
test tests::nol ... ok
test tests::menjumlahkan ... FAILED

failures:

---- tests::menjumlahkan stdout ----

thread 'tests::menjumlahkan' (41) panicked at src/main.rs:3:67:
assertion \`left == right\` failed
  left: 4
 right: 5
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace


failures:
    tests::menjumlahkan

test result: FAILED. 1 passed; 1 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
`;

describe("parseTestOutput", () => {
  it("membaca test yang lulus dan gagal beserta detail kegagalan", () => {
    const report = parseTestOutput({ success: false, stdout: FAILING_STDOUT, stderr: "" });

    expect(report.compiled).toBe(true);
    expect(report.passedCount).toBe(1);
    expect(report.failedCount).toBe(1);
    expect(report.tests).toEqual([
      { name: "nol", passed: true },
      { name: "menjumlahkan", passed: false },
    ]);
    expect(report.failureDetails).toContain("left: 4");
    expect(report.failureDetails).not.toContain("RUST_BACKTRACE");
    expect(report.failureDetails).not.toContain("    tests::menjumlahkan");
  });

  it("menandai kode yang gagal dikompilasi", () => {
    const report = parseTestOutput({
      success: false,
      stdout: "",
      stderr: "error[E0425]: cannot find value",
    });

    expect(report.compiled).toBe(false);
    expect(report.tests).toEqual([]);
  });
});

describe("humanizeTestName", () => {
  it("membuang path modul dan mengganti garis bawah dengan spasi", () => {
    expect(humanizeTestName("tests::menjumlahkan_dua_angka")).toBe("menjumlahkan dua angka");
  });
});
