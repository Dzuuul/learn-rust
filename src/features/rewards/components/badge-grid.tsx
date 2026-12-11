import { CheckIcon, LockIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { BADGES, type BadgeId } from "../lib/badges";

export function BadgeGrid({ earned }: { earned: BadgeId[] }) {
  const owned = new Set(earned);

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {(Object.keys(BADGES) as BadgeId[]).map((id) => {
        const has = owned.has(id);
        const Icon = has ? CheckIcon : LockIcon;
        return (
          <li
            key={id}
            className={cn(
              "flex gap-3 rounded-xl border-2 p-4",
              has ? "border-verdigris bg-verdigris/10" : "border-dashed border-foreground/25",
            )}
          >
            <Icon
              aria-hidden
              className={cn("mt-0.5 size-5 shrink-0", has ? "text-verdigris" : "opacity-50")}
            />
            <div>
              <p className="font-semibold">
                {BADGES[id].title}
                <span className="sr-only">{has ? " (sudah didapat)" : " (belum didapat)"}</span>
              </p>
              <p className="text-sm text-muted-foreground">{BADGES[id].description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
