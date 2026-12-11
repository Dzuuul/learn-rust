import type { Metadata } from "next";
import { Suspense } from "react";
import { KineticText } from "@/features/motion/components/kinetic-text";
import { Leaderboard, LeaderboardSkeleton } from "@/features/rewards/components/leaderboard";
import { RANKS } from "@/features/rewards/lib/ranks";
import { XP } from "@/features/rewards/lib/xp";

export const metadata: Metadata = {
  title: "Peringkat",
  description: "Kumpulkan XP dari pelajaran, latihan, dan kuis, lalu naikkan rankmu.",
};

const WAYS = [
  { label: "Menyelesaikan satu pelajaran", points: XP.lesson },
  { label: "Lulus latihan (sekali per latihan)", points: XP.exercise },
  { label: "Bonus lulus di percobaan pertama", points: XP.firstTry },
  { label: "Tiap jawaban benar pada skor kuis terbaikmu", points: XP.quizCorrect },
  { label: "Menuntaskan modul (kuis minimal 80%)", points: XP.module },
  { label: "Setiap hari kamu belajar", points: XP.activeDay },
];

export default function RankPage({ searchParams }: PageProps<"/peringkat">) {
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6">
      <header>
        <KineticText
          text="Peringkat"
          className="font-display text-[clamp(3.5rem,10vw,6rem)] leading-[0.9] font-extrabold"
        />
        <p className="animate-line-in mt-3 text-lg text-muted-foreground [--i:4]">
          Setiap pelajaran, latihan, dan kuis menambah XP. XP menaikkan rankmu.
        </p>
      </header>

      <Suspense fallback={<LeaderboardSkeleton />}>
        <Leaderboard searchParams={searchParams} />
      </Suspense>

      <div className="grid gap-10 md:grid-cols-2">
        <section aria-labelledby="cara-xp">
          <h2 id="cara-xp" className="font-display text-2xl font-extrabold">
            Cara mendapat XP
          </h2>
          <dl className="mt-3 divide-y border-y">
            {WAYS.map((way) => (
              <div key={way.label} className="flex justify-between gap-4 py-2.5">
                <dt>{way.label}</dt>
                <dd className="font-semibold whitespace-nowrap tabular-nums">+{way.points}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="daftar-rank">
          <h2 id="daftar-rank" className="font-display text-2xl font-extrabold">
            Daftar rank
          </h2>
          <ol className="mt-3 divide-y border-y">
            {RANKS.map((rank) => (
              <li key={rank.name} className="flex justify-between gap-4 py-2.5">
                <span>{rank.name}</span>
                <span className="font-semibold tabular-nums">
                  {rank.minXp.toLocaleString("id-ID")} XP
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
