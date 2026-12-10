import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import { LESSON_BACK, LESSON_FORWARD } from "@/features/motion/lib/transitions";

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
      transitionTypes={[isNext ? LESSON_FORWARD : LESSON_BACK]}
      className={`group flex items-center gap-3 rounded-xl border-2 px-4 py-3 transition-[border-color,translate,box-shadow] duration-300 ease-(--ease-back) hover:-translate-y-1 hover:border-foreground hover:shadow-[0_6px_0_0_var(--foreground)] ${isNext ? "justify-end text-right sm:col-start-2" : ""}`}
    >
      {!isNext && (
        <ChevronLeftIcon className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-x-1 group-hover:text-flare" />
      )}
      <span>
        <span className="block text-sm text-muted-foreground">{link.label}</span>
        <span className="font-display text-xl font-bold">{link.title}</span>
      </span>
      {isNext && (
        <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-flare" />
      )}
    </Link>
  );
}
