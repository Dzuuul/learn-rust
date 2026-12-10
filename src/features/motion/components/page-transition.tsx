"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import { LESSON_BACK, LESSON_FORWARD } from "@/features/motion/lib/transitions";

const ENTER = { [LESSON_FORWARD]: LESSON_FORWARD, [LESSON_BACK]: LESSON_BACK, default: "page-in" };
const EXIT = { [LESSON_FORWARD]: LESSON_FORWARD, [LESSON_BACK]: LESSON_BACK, default: "page-out" };

/**
 * Animasi keluar-masuk halaman lewat View Transitions API. Kuncinya `depth` segmen pertama
 * path, jadi bagian yang sama (misalnya satu modul) tidak di-mount ulang dan sidebar-nya
 * tidak kehilangan posisi scroll. Tanpa dukungan browser, halaman berganti seperti biasa.
 */
export function PageTransition({ children, depth }: { children: ReactNode; depth: number }) {
  const key =
    usePathname()
      .split("/")
      .slice(0, depth + 1)
      .join("/") || "/";

  return (
    <ViewTransition key={key} enter={ENTER} exit={EXIT} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
