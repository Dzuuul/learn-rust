import { ProgressBar } from "@/features/progress/components/progress-bar";
import { RANKS } from "../lib/ranks";
import type { RewardSummary } from "../queries";

const numberFormat = new Intl.NumberFormat("id-ID");

/** Rank pelajar saat ini dan jaraknya ke rank berikutnya. */
export function RankCard({ rewards }: { rewards: RewardSummary }) {
  const { xp, weeklyXp, rank: status } = rewards;
  const { rank, level, next, progress } = status;

  return (
    <div className="rounded-2xl bg-night p-6 text-night-foreground dark:ring-1 dark:ring-night-foreground/20">
      <p className="text-sm opacity-75">
        Rank {level} dari {RANKS.length}
      </p>
      <p className="font-stencil text-[clamp(2.75rem,8vw,4.5rem)] leading-none text-flare">
        {rank.name}
      </p>
      <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-2">
        <div>
          <dt className="text-sm opacity-75">Total skor</dt>
          <dd className="font-display text-3xl font-extrabold tabular-nums">
            {numberFormat.format(xp)} XP
          </dd>
        </div>
        <div>
          <dt className="text-sm opacity-75">Pekan ini</dt>
          <dd className="font-display text-3xl font-extrabold tabular-nums">
            {numberFormat.format(weeklyXp)} XP
          </dd>
        </div>
      </dl>
      <ProgressBar
        percent={Math.round(progress * 100)}
        label="Progres menuju rank berikutnya"
        className="mt-4 bg-night-foreground/20"
      />
      <p className="mt-2 text-sm opacity-75">
        {next
          ? `${numberFormat.format(next.minXp - xp)} XP lagi menuju ${next.name}.`
          : "Kamu sudah di rank tertinggi."}
      </p>
    </div>
  );
}
