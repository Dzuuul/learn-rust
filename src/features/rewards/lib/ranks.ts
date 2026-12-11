/** Rank berdasarkan total XP. Rank awal sengaja cepat dicapai supaya pemula cepat merasa maju. */
export const RANKS = [
  { name: "Pemula", minXp: 0 },
  { name: "Penjelajah", minXp: 100 },
  { name: "Perakit", minXp: 300 },
  { name: "Pemburu Bug", minXp: 700 },
  { name: "Insinyur", minXp: 1500 },
  { name: "Arsitek", minXp: 3000 },
  { name: "Maestro", minXp: 6000 },
  { name: "Legenda", minXp: 10000 },
] as const;

export type Rank = (typeof RANKS)[number];

export type RankStatus = {
  rank: Rank;
  /** 1 untuk rank pertama. */
  level: number;
  next: Rank | null;
  /** 0–1: seberapa dekat ke rank berikutnya (1 di rank tertinggi). */
  progress: number;
};

export function rankFor(xp: number): RankStatus {
  const index = Math.max(
    RANKS.findLastIndex((rank) => xp >= rank.minXp),
    0,
  );
  const rank = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (xp - rank.minXp) / (next.minXp - rank.minXp) : 1;
  return { rank, level: index + 1, next, progress };
}
