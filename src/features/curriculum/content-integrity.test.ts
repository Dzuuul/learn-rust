import { readdirSync } from "node:fs";
import { join } from "node:path";
import { allExercises, allLessons, allModules, glossary } from "content-collections";
import { describe, expect, it } from "vitest";

/**
 * content-collections melewatkan dokumen yang gagal di-parse tanpa menghentikan build.
 * Test ini memastikan setiap file konten benar-benar menjadi dokumen.
 * Jalankan `next build` atau `next dev` dulu agar folder .content-collections terbentuk.
 */
const ROOT = "content/modules";
const moduleDirs = readdirSync(ROOT);
const files = (dir: string, ext: string) => readdirSync(dir).filter((f) => f.endsWith(ext));

describe("integritas konten", () => {
  it("setiap module.yaml menjadi modul", () => {
    expect(allModules).toHaveLength(moduleDirs.length);
  });

  it("setiap file .mdx menjadi pelajaran", () => {
    const count = moduleDirs.reduce((sum, dir) => sum + files(join(ROOT, dir), ".mdx").length, 0);
    expect(allLessons).toHaveLength(count);
  });

  it("setiap file latihan menjadi latihan", () => {
    const count = moduleDirs.reduce((sum, dir) => {
      const exerciseDir = join(ROOT, dir, "exercises");
      try {
        return sum + files(exerciseDir, ".yaml").length;
      } catch {
        return sum;
      }
    }, 0);
    expect(allExercises).toHaveLength(count);
  });

  it("glosarium terbaca", () => {
    expect(glossary.terms.length).toBeGreaterThan(0);
  });

  it("id pelajaran dan latihan unik", () => {
    const lessonIds = allLessons.map((l) => l.id);
    const exerciseIds = allExercises.map((e) => e.id);
    expect(new Set(lessonIds).size).toBe(lessonIds.length);
    expect(new Set(exerciseIds).size).toBe(exerciseIds.length);
  });

  it("setiap modul yang terbit punya pelajaran dan kuis", () => {
    for (const m of allModules.filter((m) => m.status === "published")) {
      expect(
        allLessons.some((l) => l.moduleSlug === m.slug),
        m.slug,
      ).toBe(true);
      expect(m.quiz.length, m.slug).toBeGreaterThan(0);
    }
  });
});
