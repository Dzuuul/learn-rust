import Link from "next/link";
import { Button } from "@/components/ui/button";
import { loginHref } from "@/features/auth/paths";
import { getCurrentUser } from "@/features/auth/session";
import { cn } from "@/lib/utils";
import {
  getLeaderboard,
  getLeaderboardProfile,
  getViewerRewards,
  type LeaderboardPeriod,
} from "../queries";
import { ProfileForm } from "./profile-form";
import { RankCard } from "./rank-card";

const PERIODS: { id: LeaderboardPeriod; label: string; href: string }[] = [
  { id: "pekan", label: "Pekan ini", href: "/peringkat" },
  { id: "semua", label: "Sepanjang masa", href: "/peringkat?periode=semua" },
];

export async function Leaderboard({
  searchParams,
}: {
  searchParams: Promise<{ periode?: string | string[] }>;
}) {
  const period: LeaderboardPeriod = (await searchParams).periode === "semua" ? "semua" : "pekan";
  const user = await getCurrentUser();
  const [rows, rewards, profile] = await Promise.all([
    getLeaderboard(period, user?.id),
    user ? getViewerRewards(user.id) : null,
    user ? getLeaderboardProfile(user.id) : null,
  ]);

  return (
    <div className="space-y-10">
      {rewards ? (
        <div className="grid items-start gap-6 md:grid-cols-2">
          <RankCard rewards={rewards} />
          <ProfileForm nickname={profile?.nickname ?? ""} visible={profile?.visible ?? false} />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-foreground/15 p-6">
          <p className="flex-1 font-semibold">Masuk untuk mengumpulkan XP dan melihat rankmu.</p>
          <Button asChild>
            <Link href={loginHref("/peringkat")}>Masuk</Link>
          </Button>
        </div>
      )}

      <section aria-labelledby="papan">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="papan" className="mr-auto font-display text-3xl font-extrabold">
            Papan peringkat
          </h2>
          <nav
            aria-label="Periode papan peringkat"
            className="flex gap-1 rounded-lg bg-secondary p-1"
          >
            {PERIODS.map((p) => (
              <Link
                key={p.id}
                href={p.href}
                scroll={false}
                aria-current={p.id === period ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1 text-sm",
                  p.id === period ? "bg-background font-semibold" : "text-muted-foreground",
                )}
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {period === "pekan"
            ? "XP yang didapat sejak Senin pukul 00.00 WIB."
            : "Total XP sejak pertama belajar."}
        </p>

        {rows.length === 0 ? (
          <p className="mt-4 border-y py-6 text-muted-foreground">
            Belum ada yang tampil di sini. Selesaikan satu pelajaran, lalu setujui tampil di papan
            peringkat.
          </p>
        ) : (
          <ol className="mt-4 divide-y border-y">
            {rows.map((row) => (
              <li
                key={row.nickname}
                className={cn(
                  "grid grid-cols-[3rem_1fr_auto] items-center gap-3 px-2 py-3",
                  row.isViewer && "bg-flare/10",
                )}
              >
                <span className="font-display text-3xl font-extrabold tabular-nums">
                  {row.position}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {row.nickname}
                    {row.isViewer && " (kamu)"}
                  </span>
                  <span className="block text-sm text-muted-foreground">{row.rankName}</span>
                </span>
                <span className="font-semibold tabular-nums">
                  {row.xp.toLocaleString("id-ID")} XP
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

export function LeaderboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden>
      <div className="h-48 animate-pulse rounded-2xl bg-muted" />
      <div className="h-64 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}
