import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";

/** Tanda "{}": blok kode, bagian yang ada di hampir semua bahasa pemrograman. */
export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2" aria-label={SITE_NAME}>
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-md bg-flare font-mono text-lg leading-none font-bold text-flare-foreground shadow-[inset_0_-3px_0_rgb(0_0_0/0.18)] transition-transform duration-500 ease-(--ease-back) group-hover:scale-110 group-hover:-rotate-12"
      >
        {"{}"}
      </span>
      <span className="hidden font-display text-[1.5rem] leading-none font-extrabold min-[540px]:inline">
        belajar<span className="text-flare">·</span>programming
      </span>
    </Link>
  );
}
