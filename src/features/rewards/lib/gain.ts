import { BADGES, type BadgeId } from "./badges";
import type { RankStatus } from "./ranks";

type Snapshot = { xp: number; rank: RankStatus; badges: BadgeId[] };

/** Apa yang baru didapat dari satu aksi, untuk diumumkan ke pelajar. */
export type RewardGain = {
  gained: number;
  xp: number;
  /** Nama rank baru bila aksi ini menaikkan rank. */
  rankUp: string | null;
  /** Judul lencana yang baru terbuka. */
  newBadges: string[];
};

export function rewardGain(before: Snapshot, after: Snapshot): RewardGain {
  return {
    gained: after.xp - before.xp,
    xp: after.xp,
    rankUp: after.rank.level > before.rank.level ? after.rank.rank.name : null,
    newBadges: after.badges
      .filter((id) => !before.badges.includes(id))
      .map((id) => BADGES[id].title),
  };
}
