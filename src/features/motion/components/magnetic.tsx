"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FINE_POINTER, gsap, useGSAP } from "../lib/gsap";

/** Isi bergeser mengikuti kursor saat didekati, lalu memantul kembali. Hanya untuk mouse. */
export function Magnetic({
  children,
  className,
  strength = 0.35,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(FINE_POINTER, () => {
        const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
        const move = (event: PointerEvent) => {
          const box = el.getBoundingClientRect();
          x((event.clientX - (box.left + box.width / 2)) * strength);
          y((event.clientY - (box.top + box.height / 2)) * strength);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
