import Link from "next/link";
import { Button } from "@/components/ui/button";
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

  return <UserMenu name={user.name} email={user.email} />;
}

export function UserNavFallback() {
  return <div className="h-8 w-16 animate-pulse rounded-md bg-muted" aria-hidden />;
}
