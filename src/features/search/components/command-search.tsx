"use client";

import { SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { SearchGroup } from "../types";

export function CommandSearch({ groups }: { groups: SearchGroup[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        // Di md menu utama muncul, jadi pencarian diringkas lagi menjadi ikon sampai lg.
        className="w-9 justify-start gap-2 px-2 text-muted-foreground sm:w-56 md:w-9 lg:w-56"
        aria-label="Cari materi"
      >
        <SearchIcon />
        <span className="hidden sm:inline md:hidden lg:inline">Cari materi…</span>
        <kbd className="ml-auto hidden rounded bg-muted px-1.5 font-mono text-[0.7rem] sm:inline md:hidden lg:inline">
          Ctrl K
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Cari materi"
        description="Cari pelajaran, modul, atau halaman"
      >
        <CommandInput placeholder="Contoh: ownership, Vec, trait…" />
        <CommandList>
          <CommandEmpty>Tidak ada materi yang cocok.</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup key={group.heading} heading={group.heading}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.href}
                  value={`${item.title} ${item.description ?? ""} ${group.heading}`}
                  onSelect={() => go(item.href)}
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{item.title}</span>
                    {item.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
