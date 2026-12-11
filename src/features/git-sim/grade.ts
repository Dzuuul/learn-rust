import type { TestCase } from "@/features/runner/types";
import { commandLines, findCommit, type Repo, replay } from "./repo";

const sortedEntries = (record: Record<string, unknown>) =>
  JSON.stringify(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));

/**
 * Memberi nomor pada setiap bentuk riwayat (isi snapshot + susunan induk, pesan diabaikan).
 * Bentuk yang sama mendapat nomor yang sama di kedua repo. Memakai nomor, bukan teks bersarang,
 * agar ukurannya tidak membengkak saat banyak merge.
 */
function shaper(shapes: Map<string, number>) {
  return (repo: Repo, name: string): number => {
    const ids = new Map<string, number>();
    // `commits` urut sesuai waktu dibuat, jadi induk selalu diproses sebelum anaknya.
    for (const commit of repo.commits) {
      const key = `${sortedEntries(commit.files)}:${commit.parents.map((p) => ids.get(p))}`;
      if (!shapes.has(key)) shapes.set(key, shapes.size + 1);
      ids.set(commit.id, shapes.get(key)!);
    }
    return ids.get(repo.branches[name] ?? "") ?? 0;
  };
}

/**
 * Membandingkan hasil perintah pelajar dengan hasil perintah solusi, keduanya dimulai dari
 * keadaan awal yang sama. Cara mencapainya bebas, yang dinilai keadaan akhirnya.
 */
export function gradeGit(setup: string, solution: string, attempt: string): TestCase[] {
  const start = replay(commandLines(setup));
  const want = replay(commandLines(solution), start);
  const got = replay(commandLines(attempt), start);
  const names = (repo: Repo) => Object.keys(repo.branches).sort().join(", ");
  const everyBranch = (same: (name: string) => boolean) =>
    names(got) === names(want) && Object.keys(want.branches).every(same);
  const tip = (repo: Repo, name: string) => findCommit(repo, repo.branches[name])?.files ?? {};
  const shape = shaper(new Map());

  return [
    { name: "Repository sudah dibuat", passed: got.initialized === want.initialized },
    { name: `Daftar branch: ${names(want)}`, passed: names(got) === names(want) },
    { name: `Berada di branch ${want.head}`, passed: got.head === want.head },
    {
      name: "Isi setiap branch sesuai",
      passed: everyBranch((n) => sortedEntries(tip(got, n)) === sortedEntries(tip(want, n))),
    },
    {
      name: "Susunan commit sesuai",
      passed: everyBranch((n) => shape(got, n) === shape(want, n)),
    },
    {
      name: "Staging dan working tree sesuai",
      passed:
        sortedEntries(got.index) === sortedEntries(want.index) &&
        sortedEntries(got.work) === sortedEntries(want.work) &&
        Boolean(got.merging) === Boolean(want.merging),
    },
  ];
}
