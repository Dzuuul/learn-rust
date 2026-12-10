"use client";

import { MenuIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./nav-link";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buka menu">
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-6">
        <SheetTitle className="mb-4">Menu</SheetTitle>
        <nav className="flex flex-col gap-1" onClick={() => setOpen(false)}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} href={item.href} className="text-base">
              {item.label}
            </NavLink>
          ))}
          <NavLink href="/dashboard" className="text-base">
            Dashboard
          </NavLink>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
