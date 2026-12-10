"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-md px-2.5 py-1.5 text-[0.95rem] text-muted-foreground transition-colors hover:text-foreground",
        active && "font-semibold text-foreground",
        className,
      )}
    >
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-2.5 bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-flare transition-transform duration-500 ease-(--ease-out-expo)",
          active && "scale-x-100",
        )}
      />
    </Link>
  );
}
