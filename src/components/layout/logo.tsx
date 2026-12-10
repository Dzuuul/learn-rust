import Link from "next/link";
import { SITE_NAME } from "@/lib/constants";

/** Tanda "&": operator borrow di Rust, konsep pertama yang membuat Rust terasa berbeda. */
export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-bold tracking-tight"
      aria-label={SITE_NAME}
    >
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-md bg-primary font-mono text-base leading-none text-primary-foreground"
      >
        &amp;
      </span>
      <span className="text-[1.05rem]">
        belajar<span className="text-muted-foreground">·</span>rust
      </span>
    </Link>
  );
}
