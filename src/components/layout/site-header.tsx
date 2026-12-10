import { Suspense } from "react";
import { UserNav, UserNavFallback } from "@/features/auth/components/user-nav";
import { CommandSearch } from "@/features/search/components/command-search";
import { getSearchGroups } from "@/features/search/search-items";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <MobileNav />
        <Logo />
        <nav aria-label="Navigasi utama" className="ml-4 hidden items-center gap-0.5 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} href={item.href}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <CommandSearch groups={getSearchGroups()} />
          <ThemeToggle />
          <Suspense fallback={<UserNavFallback />}>
            <UserNav />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
