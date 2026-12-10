"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../lib/gsap";

/**
 * Angka yang dihitung naik saat pertama terlihat. HTML awal sudah berisi nilai akhirnya,
 * jadi tanpa JavaScript atau dengan gerak dikurangi angkanya tetap benar.
 */
export function CountUp({
  value,
  suffix = "",
  className,
  duration = 1.4,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = `${value}${suffix}`;

  useGSAP(
    () => {
      // Ubah node teks milik React secara langsung agar render berikutnya tetap sinkron.
      const node = ref.current?.firstChild;
      if (!(node instanceof Text) || value === 0) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const counter = { n: 0 };
        node.nodeValue = `0${suffix}`;
        gsap.to(counter, {
          n: value,
          duration,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 95%", once: true },
          onUpdate: () => {
            node.nodeValue = `${Math.round(counter.n)}${suffix}`;
          },
        });
        return () => {
          node.nodeValue = text;
        };
      });
      return () => mm.revert();
    },
    { dependencies: [value, suffix] },
  );

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
