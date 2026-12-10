import { describe, expect, it } from "vitest";
import { loginHref, safeReturnTo } from "./paths";

describe("safeReturnTo", () => {
  it("hanya mengizinkan path internal", () => {
    expect(safeReturnTo("/belajar/dasar")).toBe("/belajar/dasar");
    expect(safeReturnTo("//evil.example")).toBe("/dashboard");
    expect(safeReturnTo("https://evil.example")).toBe("/dashboard");
    expect(safeReturnTo(null)).toBe("/dashboard");
  });

  it("menyandikan path kembali di URL masuk", () => {
    expect(loginHref("/belajar/a b")).toBe("/masuk?kembali=%2Fbelajar%2Fa%20b");
  });
});
