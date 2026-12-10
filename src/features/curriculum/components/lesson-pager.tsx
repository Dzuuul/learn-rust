import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";

export type PagerLink = { href: string; title: string; label: string };

export function LessonPager({ previous, next }: { previous?: PagerLink; next?: PagerLink }) {
  return (
    <nav aria-label="Navigasi pelajaran" className="mt-12 grid gap-3 border-t pt-6 sm:grid-cols-2">
      {previous ? <PagerItem link={previous} direction="previous" /> : <span />}
      {next && <PagerItem link={next} direction="next" />}
    </nav>
  );
}

function PagerItem({ link, direction }: { link: PagerLink; direction: "previous" | "next" }) {
  const isNext = direction === "next";
  return (
    <Link
      href={link.href}
      className={`group flex items-center gap-3 rounded-lg border px-4 py-3 hover:border-foreground/40 ${isNext ? "justify-end text-right sm:col-start-2" : ""}`}
    >
      {!isNext && <ChevronLeftIcon className="size-5 shrink-0 text-muted-foreground" />}
      <span>
        <span className="block text-sm text-muted-foreground">{link.label}</span>
        <span className="font-semibold">{link.title}</span>
      </span>
      {isNext && <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground" />}
    </Link>
  );
}
