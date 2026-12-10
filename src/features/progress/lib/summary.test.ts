import { describe, expect, it } from "vitest";
import { firstUnfinished, overallPercent, summarizeModule } from "./summary";

const outline = {
  slug: "dasar",
  title: "Dasar",
  lessonIds: ["dasar/a", "dasar/b"],
  exerciseIds: ["dasar/x", "dasar/y"],
};

describe("summarizeModule", () => {
  it("menghitung persentase dari pelajaran dan latihan", () => {
    const summary = summarizeModule(outline, new Set(["dasar/a", "lain/z"]), new Set(["dasar/x"]));
    expect(summary).toMatchObject({ lessonsDone: 1, exercisesDone: 1, percent: 50 });
  });

  it("mengembalikan 0% untuk modul kosong", () => {
    expect(
      summarizeModule({ ...outline, lessonIds: [], exerciseIds: [] }, new Set(), new Set()).percent,
    ).toBe(0);
  });
});

describe("overallPercent dan firstUnfinished", () => {
  it("menggabungkan semua modul", () => {
    const done = summarizeModule(outline, new Set(outline.lessonIds), new Set(outline.exerciseIds));
    const empty = summarizeModule({ ...outline, slug: "b" }, new Set(), new Set());
    expect(overallPercent([done, empty])).toBe(50);
  });

  it("mencari pelajaran pertama yang belum selesai", () => {
    expect(firstUnfinished(["a", "b", "c"], new Set(["a"]))).toBe("b");
    expect(firstUnfinished(["a"], new Set(["a"]))).toBeUndefined();
  });
});
