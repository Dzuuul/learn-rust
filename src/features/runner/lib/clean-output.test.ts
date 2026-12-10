import { describe, expect, it } from "vitest";
import { cleanStderr } from "./clean-output";

describe("cleanStderr", () => {
  it("membuang log cargo dan menyisakan diagnostik", () => {
    const stderr = [
      "   Compiling playground v0.0.1 (/playground)",
      "error[E0384]: cannot assign twice to immutable variable `x`",
      " --> src/main.rs:3:5",
      "    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.50s",
      "     Running `target/debug/playground`",
    ].join("\n");

    expect(cleanStderr(stderr)).toBe(
      "error[E0384]: cannot assign twice to immutable variable `x`\n --> src/main.rs:3:5",
    );
  });
});
