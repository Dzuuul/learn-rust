import { describe, expect, it } from "vitest";
import { longestStreak } from "@/features/progress/lib/streak";
import { earnedBadges } from "./badges";
import { rewardGain } from "./gain";
import { rankFor } from "./ranks";
import { type CatalogModule, type LearnerActivity, totalXp, weekStart, xpEvents } from "./xp";

const modules: CatalogModule[] = [
  {
    id: "rust/a",
    courseSlug: "rust",
    lessonIds: ["rust/a/1", "rust/a/2"],
    exerciseIds: ["rust/a/ex"],
    hasQuiz: true,
  },
  { id: "rust/b", courseSlug: "rust", lessonIds: ["rust/b/1"], exerciseIds: [], hasQuiz: true },
];
/** 10.00 WIB pada tanggal tersebut. */
const at = (day: string) => new Date(`${day}T03:00:00Z`);
const activity = (part: Partial<LearnerActivity>): LearnerActivity => ({
  lessons: [],
  submissions: [],
  quizzes: [],
  activeDays: [],
  ...part,
});
const xpOf = (part: Partial<LearnerActivity>, sinceDay?: string) =>
  totalXp(xpEvents(activity(part), modules), sinceDay);

describe("xpEvents", () => {
  it("menghitung pelajaran yang dikenal dan mengabaikan ID yang sudah tidak ada", () => {
    const lessons = [
      { lessonId: "rust/a/1", completedAt: at("2026-12-08") },
      { lessonId: "rust/hilang/x", completedAt: at("2026-12-08") },
    ];
    expect(xpOf({ lessons })).toBe(10);
  });

  it("memberi XP latihan sekali, plus bonus jika lulus di percobaan pertama", () => {
    const pass = (day: string) => ({ exerciseId: "rust/a/ex", passed: true, createdAt: at(day) });
    const fail = (day: string) => ({ exerciseId: "rust/a/ex", passed: false, createdAt: at(day) });
    expect(xpOf({ submissions: [pass("2026-12-09"), pass("2026-12-08")] })).toBe(40);
    expect(
      xpOf({ submissions: [fail("2026-12-08"), pass("2026-12-09"), pass("2026-12-10")] }),
    ).toBe(30);
  });

  it("memakai skor kuis terbaik, dan pekan ini hanya mendapat kenaikannya", () => {
    const quizzes = [
      { moduleId: "rust/a", score: 3, total: 5, createdAt: at("2026-12-01") },
      { moduleId: "rust/a", score: 5, total: 5, createdAt: at("2026-12-08") },
      { moduleId: "rust/a", score: 4, total: 5, createdAt: at("2026-12-09") },
    ];
    expect(xpOf({ quizzes })).toBe(25);
    expect(xpOf({ quizzes }, "2026-12-07")).toBe(10);
  });

  it("menandai modul tuntas pada hari syarat terakhir terpenuhi", () => {
    const base = {
      lessons: [
        { lessonId: "rust/a/1", completedAt: at("2026-12-08") },
        { lessonId: "rust/a/2", completedAt: at("2026-12-09") },
      ],
      submissions: [{ exerciseId: "rust/a/ex", passed: true, createdAt: at("2026-12-10") }],
    };
    const passedQuiz = activity({
      ...base,
      quizzes: [{ moduleId: "rust/a", score: 4, total: 5, createdAt: at("2026-12-08") }],
    });
    const weakQuiz = activity({
      ...base,
      quizzes: [{ moduleId: "rust/a", score: 3, total: 5, createdAt: at("2026-12-08") }],
    });

    expect(xpEvents(passedQuiz, modules).find((e) => e.kind === "module")).toEqual({
      kind: "module",
      ref: "rust/a",
      points: 50,
      day: "2026-12-10",
    });
    expect(xpEvents(weakQuiz, modules).some((e) => e.kind === "module")).toBe(false);
  });

  it("memberi XP sekali per hari aktif", () => {
    expect(xpOf({ activeDays: ["2026-12-08", "2026-12-08", "2026-12-09"] })).toBe(10);
  });
});

describe("weekStart", () => {
  it("mengembalikan Senin pada pekan yang sama", () => {
    expect(weekStart("2026-12-11")).toBe("2026-12-07");
    expect(weekStart("2026-12-07")).toBe("2026-12-07");
    expect(weekStart("2026-12-13")).toBe("2026-12-07");
  });
});

describe("rankFor", () => {
  it("menentukan rank, rank berikutnya, dan progresnya", () => {
    expect(rankFor(0)).toMatchObject({
      rank: { name: "Pemula" },
      level: 1,
      next: { name: "Penjelajah" },
      progress: 0,
    });
    expect(rankFor(150)).toMatchObject({ rank: { name: "Penjelajah" }, level: 2, progress: 0.25 });
    expect(rankFor(12000)).toMatchObject({
      rank: { name: "Legenda" },
      level: 8,
      next: null,
      progress: 1,
    });
  });
});

describe("earnedBadges", () => {
  it("memberi lencana kursus tuntas setelah semua modul tuntas", () => {
    const done = activity({
      lessons: ["rust/a/1", "rust/a/2", "rust/b/1"].map((lessonId) => ({
        lessonId,
        completedAt: at("2026-12-08"),
      })),
      submissions: [{ exerciseId: "rust/a/ex", passed: true, createdAt: at("2026-12-08") }],
      quizzes: [
        { moduleId: "rust/a", score: 5, total: 5, createdAt: at("2026-12-08") },
        { moduleId: "rust/b", score: 4, total: 5, createdAt: at("2026-12-08") },
      ],
      activeDays: [
        "2026-12-01",
        "2026-12-02",
        "2026-12-03",
        "2026-12-04",
        "2026-12-05",
        "2026-12-06",
        "2026-12-07",
      ],
    });
    expect(earnedBadges(xpEvents(done, modules), done, modules)).toEqual([
      "pelajaran-pertama",
      "latihan-pertama",
      "kuis-sempurna",
      "streak-7",
      "modul-tuntas",
      "kursus-tuntas",
    ]);
  });
});

describe("longestStreak", () => {
  it("mencari rangkaian hari berturut-turut terpanjang", () => {
    expect(
      longestStreak(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-06"]),
    ).toBe(3);
    expect(longestStreak([])).toBe(0);
  });
});

describe("rewardGain", () => {
  it("melaporkan XP tambahan, kenaikan rank, dan lencana baru", () => {
    const before = { xp: 90, rank: rankFor(90), badges: [] };
    const after = { xp: 130, rank: rankFor(130), badges: ["latihan-pertama" as const] };
    expect(rewardGain(before, after)).toEqual({
      gained: 40,
      xp: 130,
      rankUp: "Penjelajah",
      newBadges: ["Test hijau"],
    });
    expect(rewardGain(after, after)).toMatchObject({ gained: 0, rankUp: null, newBadges: [] });
  });
});
