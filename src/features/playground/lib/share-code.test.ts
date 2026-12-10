import { describe, expect, it } from "vitest";
import { decodeCode, encodeCode, readSharedParam } from "./share-code";

describe("share-code", () => {
  it("encode lalu decode menghasilkan kode yang sama, termasuk karakter non-ASCII", async () => {
    const code = 'fn main() {\n    println!("Halo, dunia! ✓ {}", 42);\n}\n';
    const encoded = await encodeCode(code);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(await decodeCode(encoded)).toBe(code);
  });

  it("membaca parameter dari fragment URL", () => {
    expect(readSharedParam("#kode=abc")).toBe("abc");
    expect(readSharedParam("")).toBeNull();
  });
});
