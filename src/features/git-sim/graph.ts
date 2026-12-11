import { findCommit, type Repo } from "./repo";

export type GraphNode = {
  id: string;
  message: string;
  parents: string[];
  lane: number;
  labels: string[];
};

/** Menyusun commit yang masih terjangkau branch menjadi baris (terbaru di atas) dan jalur. */
export function layoutGraph(repo: Repo): GraphNode[] {
  const lanes = new Map<string, number>();
  let lane = 0;
  const claim = (start: string | null | undefined) => {
    let id = start;
    let used = false;
    while (id && !lanes.has(id)) {
      lanes.set(id, lane);
      used = true;
      id = findCommit(repo, id)?.parents[0];
    }
    if (used) lane += 1;
  };

  const names = Object.keys(repo.branches).sort(
    (a, b) => Number(b === "main") - Number(a === "main") || a.localeCompare(b),
  );
  names.forEach((name) => claim(repo.branches[name]));
  // Riwayat branch yang sudah dihapus tetap terjangkau lewat induk kedua merge commit.
  for (const commit of [...repo.commits].reverse()) {
    if (lanes.has(commit.id)) commit.parents.slice(1).forEach(claim);
  }

  return [...repo.commits]
    .reverse()
    .filter((c) => lanes.has(c.id))
    .map((c) => ({
      id: c.id,
      message: c.message,
      parents: c.parents,
      lane: lanes.get(c.id)!,
      labels: names
        .filter((n) => repo.branches[n] === c.id)
        .map((n) => (n === repo.head ? `HEAD → ${n}` : n)),
    }));
}
