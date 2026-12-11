import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getViewerRewards } from "@/features/rewards/queries";
import { getCurrentUser } from "../session";
import { UserMenu } from "./user-menu";

export async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Button asChild size="sm">
        <Link href="/masuk">Masuk</Link>
      </Button>
    );
  }

  const { xp, rank } = await getViewerRewards(user.id);

  return (
    <>
      <Link
        href="/peringkat"
        className="hidden items-center gap-1.5 rounded-full border-2 border-foreground/15 px-3 py-0.5 text-sm whitespace-nowrap hover:border-flare lg:flex"
      >
        <span className="font-semibold">{rank.rank.name}</span>
        <span className="text-muted-foreground tabular-nums">{xp.toLocaleString("id-ID")} XP</span>
      </Link>
      <UserMenu name={user.name} email={user.email} score={`${rank.rank.name}, ${xp} XP`} />
    </>
  );
}

export function UserNavFallback() {
  return <div className="h-8 w-16 animate-pulse rounded-md bg-muted" aria-hidden />;
}
