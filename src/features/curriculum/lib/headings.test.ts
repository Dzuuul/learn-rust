import { describe, expect, it } from "vitest";
import { extractHeadings } from "./headings";
import { parseOrderedName } from "./ordered-name";

describe("extractHeadings", () => {
  it("mengambil heading level 2-3 dan mengabaikan isi blok kode", () => {
    const markdown = [
      "## Apa itu `Vec<T>`?",
      "```rust",
      "## bukan heading",
      "```",
      "### Detail",
      "#### terlalu dalam",
    ].join("\n");
    expect(extractHeadings(markdown)).toEqual([
      { depth: 2, text: "Apa itu Vec<T>?", id: "apa-itu-vect" },
      { depth: 3, text: "Detail", id: "detail" },
    ]);
  });

  it("blok kode empat backtick boleh berisi tiga backtick", () => {
    const markdown = ["````rust", "```", "## bukan heading", "```", "````", "## Sesudah"].join(
      "\n",
    );
    expect(extractHeadings(markdown).map((h) => h.text)).toEqual(["Sesudah"]);
  });

  it("membuat id unik untuk heading kembar", () => {
    const ids = extractHeadings("## Contoh\n## Contoh").map((h) => h.id);
    expect(ids).toEqual(["contoh", "contoh-1"]);
  });
});

describe("parseOrderedName", () => {
  it("memisahkan nomor urut dan slug", () => {
    expect(parseOrderedName("03-ownership")).toEqual({ order: 3, slug: "ownership" });
  });

  it("menolak nama tanpa nomor urut", () => {
    expect(() => parseOrderedName("ownership")).toThrow();
  });
});
