import { allExercises } from "content-collections";
import { describe, expect, it } from "vitest";
import { gradeGit } from "./grade";
import { commandLines, emptyRepo, replay, run } from "./repo";

const play = (script: string) => replay(commandLines(script));
const START = `
  git init
  echo halo > a.txt
  git add a.txt
  git commit -m awal
`;

describe("simulator git", () => {
  it("menolak perintah git sebelum init dan tidak mengubah repo saat gagal", () => {
    const step = run(emptyRepo(), "git status");
    expect(step.failed).toBe(true);
    const repo = play(START);
    const failed = run(repo, 'git commit -m "kosong"');
    expect(failed.failed).toBe(true);
    expect(failed.repo).toBe(repo);
  });

  it("memisahkan working tree, staging, dan commit", () => {
    const repo = play(`${START}
      echo dua > a.txt
      echo baru > b.txt
      git add b.txt`);
    const status = run(repo, "git status").output;
    expect(status).toContain("new file: b.txt");
    expect(status).toContain("modified: a.txt");
    expect(replay(["git restore a.txt", "git restore --staged b.txt"], repo)).toMatchObject({
      work: { "a.txt": "halo\n", "b.txt": "baru\n" },
      index: { "a.txt": "halo\n" },
    });
  });

  it("fast-forward bila branch tujuan tidak punya commit baru", () => {
    const repo = play(`${START}
      git switch -c fitur
      echo x > x.txt
      git add x.txt
      git commit -m fitur
      git switch main`);
    expect(repo.work).not.toHaveProperty("x.txt");
    const merged = run(repo, "git merge fitur");
    expect(merged.output).toContain("Fast-forward");
    expect(merged.repo.branches.main).toBe(merged.repo.branches.fitur);
  });

  it("melaporkan konflik dan menyelesaikannya dengan merge commit", () => {
    const repo = play(`${START}
      git switch -c fitur
      echo dari-fitur > a.txt
      git commit -am fitur
      git switch main
      echo dari-main > a.txt
      git commit -am utama`);
    const conflict = run(repo, "git merge fitur");
    expect(conflict.output).toContain("CONFLICT");
    expect(conflict.repo.work["a.txt"]).toContain("<<<<<<< HEAD");
    expect(run(conflict.repo, "git commit -m x").failed).toBe(true);
    const done = replay(
      ["echo gabung > a.txt", "git add a.txt", "git commit -m gabung"],
      conflict.repo,
    );
    expect(done.merging).toBeNull();
    expect(done.commits.at(-1)?.parents).toHaveLength(2);
  });

  it("tidak bisa dikelabui lewat nama berkas khusus", () => {
    expect(run(play(START), "echo x > __proto__").failed).toBe(true);
    expect(run(play(START), "cat constructor").failed).toBe(true);
    expect(run(play(START), "git switch constructor").failed).toBe(true);
  });
});

describe("gradeGit", () => {
  const solution = "echo catatan > b.txt\ngit add b.txt\ngit commit -m tambah";

  it("menilai keadaan akhir, bukan pesan commit atau urutan perintah baca", () => {
    const attempt = "git status\necho catatan > b.txt\ngit add .\ngit log\ngit commit -m beda";
    expect(gradeGit(START, solution, attempt).every((t) => t.passed)).toBe(true);
  });

  it("gagal bila belum dikerjakan atau commit-nya berlebih", () => {
    expect(gradeGit(START, solution, "").some((t) => !t.passed)).toBe(true);
    const extra = `echo sementara > b.txt\ngit add b.txt\ngit commit -m a\n${solution}`;
    expect(
      gradeGit(START, solution, extra).find((t) => t.name === "Susunan commit sesuai")?.passed,
    ).toBe(false);
  });
});

describe("latihan git di materi", () => {
  const exercises = allExercises.filter((e) => e.kind === "git");

  it("ada latihannya", () => {
    expect(exercises.length).toBeGreaterThan(0);
  });

  it.each(exercises.map((e) => [e.id, e] as const))("%s bisa diselesaikan", (_, exercise) => {
    let repo = replay(commandLines(exercise.starter));
    for (const line of commandLines(exercise.solution)) {
      const step = run(repo, line);
      expect(step.failed, `${line}: ${step.output}`).toBe(false);
      repo = step.repo;
    }
    const solved = gradeGit(exercise.starter, exercise.solution, exercise.solution);
    expect(solved.filter((t) => !t.passed)).toEqual([]);
    expect(gradeGit(exercise.starter, exercise.solution, "git status").some((t) => !t.passed)).toBe(
      true,
    );
  });
});
