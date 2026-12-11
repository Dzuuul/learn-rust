import { describe, expect, it } from "vitest";
import { classifyLine, splitGutter, summarizeExecution } from "./diagnostics";

describe("classifyLine", () => {
  it.each([
    ["error[E0382]: borrow of moved value: `nama`", "error"],
    ["warning: unused variable: `x`", "warning"],
    ["  = help: consider cloning", "note"],
    ["note: consider changing this parameter type", "note"],
    [" --> src/main.rs:8:16", "location"],
    ["  |                ^^^^ value borrowed here after move", "marker"],
    ["  |         ---- move occurs because", "marker"],
    ['8 |     println!("{nama}");', "source"],
    ["  |", "source"],
    ["Halo, dunia", "plain"],
  ] as const)("%s -> %s", (line, kind) => {
    expect(classifyLine(line)).toBe(kind);
  });
});

describe("summarizeExecution", () => {
  it("membedakan error kompilasi, panic, dan sukses", () => {
    expect(summarizeExecution({ success: true, stdout: "ok", stderr: "" }).tone).toBe("success");
    expect(summarizeExecution({ success: true, stdout: "", stderr: "warning: unused" }).tone).toBe(
      "warning",
    );
    expect(
      summarizeExecution({ success: false, stdout: "", stderr: "error[E0308]: mismatched types" })
        .label,
    ).toBe("Gagal dikompilasi");
    expect(
      summarizeExecution({
        success: false,
        stdout: "",
        stderr: "thread 'main' panicked at src/main.rs:2:5",
      }).label,
    ).toBe("Program panik saat berjalan");
  });

  it("menandai error kompilasi yang memang disengaja contohnya", () => {
    const compileError = {
      success: false,
      stdout: "",
      stderr: "error[E0384]: cannot assign twice",
    };
    expect(summarizeExecution(compileError, { expectError: true })).toMatchObject({
      tone: "expected",
      label: "Gagal dikompilasi (memang disengaja)",
    });
    // Panic tetap dilaporkan sebagai error biasa: yang disengaja hanya error kompilasi.
    expect(
      summarizeExecution(
        { success: false, stdout: "", stderr: "thread 'main' panicked at src/main.rs:2:5" },
        { expectError: true },
      ).tone,
    ).toBe("error");
    expect(
      summarizeExecution({ success: true, stdout: "ok", stderr: "" }, { expectError: true }).hint,
    ).toMatch(/berhasil memperbaikinya/);
  });
});

describe("splitGutter", () => {
  it("memisahkan nomor baris dan isi", () => {
    expect(splitGutter("8 |     let x = 1;")).toEqual({ gutter: "8 |", rest: "     let x = 1;" });
  });
});
