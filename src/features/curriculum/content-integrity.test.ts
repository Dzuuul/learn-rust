import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  allCheatsheets,
  allCourses,
  allExercises,
  allGlossaries,
  allLessons,
  allModules,
} from "content-collections";
import { describe, expect, it } from "vitest";
import { LEGACY_RUST_MODULE_SLUGS } from "../../../legacy-redirects";
import { shuffleQuiz } from "./lib/shuffle-quiz";
import { VISUALS } from "../visuals/specs";

/**
 * content-collections melewatkan dokumen yang gagal di-parse tanpa menghentikan build.
 * Test ini memastikan setiap file konten benar-benar menjadi dokumen.
 * Jalankan `next build` atau `next dev` dulu agar folder .content-collections terbentuk.
 */
const ROOT = "content/courses";
const courseDirs = readdirSync(ROOT);
const moduleDirs = courseDirs.flatMap((course) =>
  readdirSync(join(ROOT, course, "modules")).map((dir) => join(ROOT, course, "modules", dir)),
);
const files = (dir: string, ext: string) => readdirSync(dir).filter((f) => f.endsWith(ext));
const tryFiles = (dir: string, ext: string) => {
  try {
    return files(dir, ext);
  } catch {
    return [];
  }
};

describe("integritas konten", () => {
  it("setiap course.mdx menjadi kursus", () => {
    expect(allCourses).toHaveLength(courseDirs.length);
  });

  it("setiap module.yaml menjadi modul", () => {
    expect(allModules).toHaveLength(moduleDirs.length);
  });

  it("setiap file .mdx menjadi pelajaran", () => {
    const count = moduleDirs.reduce((sum, dir) => sum + files(dir, ".mdx").length, 0);
    expect(allLessons).toHaveLength(count);
  });

  it("setiap file latihan menjadi latihan", () => {
    const count = moduleDirs.reduce(
      (sum, dir) => sum + tryFiles(join(dir, "exercises"), ".yaml").length,
      0,
    );
    expect(allExercises).toHaveLength(count);
  });

  it("setiap glossary.yaml terbaca dan berisi istilah", () => {
    const count = courseDirs.filter((c) =>
      tryFiles(join(ROOT, c), ".yaml").includes("glossary.yaml"),
    );
    expect(allGlossaries).toHaveLength(count.length);
    for (const g of allGlossaries) expect(g.terms.length, g.courseSlug).toBeGreaterThan(0);
  });

  it("id unik dan selalu diawali slug kursus", () => {
    for (const items of [allModules, allLessons, allExercises]) {
      const ids = items.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const item of items)
        expect(item.id.startsWith(`${item.courseSlug}/`), item.id).toBe(true);
    }
  });

  it("setiap modul yang terbit punya pelajaran dan kuis", () => {
    for (const m of allModules.filter((m) => m.status === "published")) {
      expect(
        allLessons.some((l) => l.moduleId === m.id),
        m.id,
      ).toBe(true);
      expect(m.quiz.length, m.id).toBeGreaterThan(0);
    }
  });

  it("slug kursus tidak bentrok dengan URL lama modul Rust", () => {
    // /belajar/<modul> lama dialihkan ke /belajar/rust/<modul>; kursus bernama sama tidak akan terjangkau.
    for (const course of allCourses) {
      expect(LEGACY_RUST_MODULE_SLUGS, course.slug).not.toContain(course.slug);
    }
    expect(LEGACY_RUST_MODULE_SLUGS.length).toBeGreaterThan(0);
  });
});

describe("diagram pelajaran", () => {
  const used = moduleDirs.flatMap((dir) =>
    files(dir, ".mdx").flatMap((file) =>
      [...readFileSync(join(dir, file), "utf8").matchAll(/<Visual id="([^"]+)"/g)].map((m) => m[1]),
    ),
  );

  it("setiap <Visual> punya definisi, dan setiap definisi dipakai", () => {
    expect([...new Set(used)].sort()).toEqual(Object.keys(VISUALS).sort());
  });

  it("batang lini waktu berada di dalam sumbunya", () => {
    for (const [id, visual] of Object.entries(VISUALS)) {
      if (visual.kind !== "lanes") continue;
      for (const bar of visual.lanes.flatMap((lane) => lane.bars)) {
        expect(bar.from >= 1 && bar.to >= bar.from && bar.to <= visual.axis.length, id).toBe(true);
      }
    }
  });
});

describe("cheatsheet", () => {
  it("setiap kursus punya cheatsheet berjenjang dari pemula sampai mahir", () => {
    for (const course of allCourses) {
      const sheet = allCheatsheets.find((c) => c.courseSlug === course.slug);
      const levels = sheet?.headings.filter((h) => h.depth === 2).map((h) => h.text);
      expect(levels, course.slug).toEqual(["Pemula", "Menengah", "Mahir"]);
    }
  });
});

describe("kuis", () => {
  it("posisi jawaban benar tersebar di setiap kuis", () => {
    for (const { id, quiz } of allModules.filter((m) => m.quiz.length >= 4)) {
      const answers = quiz.map((q) => q.answer);
      const most = Math.max(...answers.map((a) => answers.filter((b) => b === a).length));
      expect(most / answers.length, id).toBeLessThanOrEqual(0.5);
    }
  });

  it("pengacakan tidak mengubah jawaban benar dan selalu sama", () => {
    const questions = [
      { options: ["a", "b", "c", "d"], answer: 2 },
      { options: ["ya", "tidak"], answer: 1 },
    ];
    const result = shuffleQuiz("x", questions);
    expect(result.map((q) => q.options[q.answer])).toEqual(["c", "tidak"]);
    expect([...result[0].options].sort()).toEqual(["a", "b", "c", "d"]);
    expect(shuffleQuiz("x", questions)).toEqual(result);
  });
});
