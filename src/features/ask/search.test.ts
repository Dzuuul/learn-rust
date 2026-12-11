import { describe, expect, it, vi } from "vitest";
import { getPassages } from ".";
import { createSearch } from "./search";

// Test berjalan di server; penanda `server-only` tidak berlaku di sini.
vi.mock("server-only", () => ({}));

/** Pertanyaan wajar beserta bagian tautan yang harus muncul di tiga jawaban teratas. */
const QUESTIONS: [course: string, question: string, expected: RegExp][] = [
  ["rust", "apa itu ownership?", /ownership/],
  ["rust", "bagaimana cara meminjam nilai", /ownership|referensi/],
  ["git", "cara membuat branch baru", /branch/],
  ["sql", "apa bedanya WHERE dan HAVING", /agregasi/],
  ["sql", "kapan memakai left join", /left-join/],
  ["typescript", "apa itu generic", /generic/],
  ["react", "kenapa daftar butuh key", /daftar/],
  ["nextjs", "apa itu server action", /server-action|mutasi/],
  ["redis", "bagaimana membuat key kedaluwarsa", /ttl/],
  ["mongodb", "cara mengelompokkan dokumen", /agregasi/],
  ["api-security", "bagaimana mencegah sql injection", /injeksi/],
  ["dsa", "apa itu binary search", /binary-search/],
];

describe("Tanya materi", () => {
  it.each(QUESTIONS)("%s: %s", (course, question, expected) => {
    const answers = createSearch(getPassages(course))(question, "", 3);
    expect(answers.map((a) => a.href).join(" ")).toMatch(expected);
  });

  it("tidak mengarang jawaban untuk pertanyaan di luar materi", () => {
    const search = createSearch(getPassages("rust"));
    expect(search("resep rendang padang enak")).toEqual([]);
    expect(search("apa itu")).toEqual([]);
  });
});
