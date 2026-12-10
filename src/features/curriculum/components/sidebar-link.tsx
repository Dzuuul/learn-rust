"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SidebarLink({ href, children }: { href: string; children: ReactNode }) {
  const active = usePathname() === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "-ml-px flex items-start gap-2 border-l py-1 pl-3 text-[0.9rem] leading-snug hover:text-foreground",
        active
          ? "border-primary font-semibold text-foreground"
          : "border-transparent text-muted-foreground",
      )}
    >
      {children}
    </Link>
  );
}
