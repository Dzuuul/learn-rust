"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger } from "../lib/gsap";

/**
 * Scroll halus (Lenis) yang disinkronkan dengan ScrollTrigger. Tidak dipasang jika pengguna
 * memilih mengurangi gerak. Tautan jangkar (#) dibiarkan native supaya hash URL dan
 * fokus tautan "Lompat ke konten" tetap bekerja.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      prevent: (node) => node.closest("[role='dialog'], [data-lenis-prevent]") !== null,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Dialog, Sheet, dan menu Radix menandai body saat mengunci scroll halaman.
    const observer = new MutationObserver(() => {
      if (document.body.hasAttribute("data-scroll-locked")) lenis.stop();
      else lenis.start();
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });

    // Font display mengubah tinggi judul setelah dimuat; posisi trigger perlu dihitung ulang.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    // Next sudah memindahkan posisi scroll saat navigasi; samakan Lenis agar sisa animasi lama berhenti.
    lenisRef.current?.reset();
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
