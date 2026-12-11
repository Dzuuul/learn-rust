"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/features/motion/lib/gsap";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    word: "BACA",
    tone: "text-cobalt",
    title: "Baca",
    body: "Materi singkat berbahasa Indonesia, disusun dari dokumentasi resmi. Istilah teknis tetap ditulis dalam bahasa Inggris.",
    card: <ReadCard />,
  },
  {
    word: "JALANKAN",
    tone: "text-flare",
    title: "Jalankan",
    body: "Tulis dan jalankan kode di browser, lihat apa yang dikatakan kompilator atau database, lalu coba lagi. Di kursus Rust, contoh di materi pun bisa dijalankan.",
    card: <RunCard />,
  },
  {
    word: "PERIKSA",
    tone: "text-foreground",
    title: "Periksa",
    body: "Latihan dinilai dengan test sungguhan, seperti cargo test di Rust. Ada petunjuk bertahap, dan solusi baru terbuka setelah kamu mencoba.",
    card: <CheckCard />,
  },
];

/**
 * Tiga langkah belajar. Kata raksasa di belakang bergeser mengikuti scroll, kartu contoh
 * melayang di depannya, dan isi kartu (terminal, hasil test) muncul baris demi baris.
 */
export function MethodSteps() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        for (const [index, step] of gsap.utils.toArray<HTMLElement>("[data-step]").entries()) {
          const scrub = { trigger: step, start: "top bottom", end: "bottom top", scrub: 0.6 };
          const direction = index % 2 === 0 ? -1 : 1;
          gsap.fromTo(
            step.querySelector("[data-word]"),
            { xPercent: direction * -12 },
            { xPercent: direction * 18, ease: "none", scrollTrigger: scrub },
          );
          gsap.fromTo(
            step.querySelector("[data-card]"),
            { y: 90, rotate: direction * -7 },
            { y: -70, rotate: direction * 4, ease: "none", scrollTrigger: scrub },
          );

          const lines = step.querySelectorAll("[data-term-line]");
          const stamp = step.querySelector("[data-stamp]");
          const mark = step.querySelector("[data-mark]");
          const once = { trigger: step.querySelector("[data-card]"), start: "top 75%", once: true };
          if (lines.length) {
            gsap.set(lines, { opacity: 0, x: -14 });
            if (stamp) gsap.set(stamp, { opacity: 0 });
            ScrollTrigger.create({
              ...once,
              onEnter: () => {
                const tl = gsap.timeline();
                tl.to(lines, {
                  opacity: 1,
                  x: 0,
                  duration: 0.4,
                  ease: "power3.out",
                  stagger: 0.28,
                });
                if (stamp)
                  tl.fromTo(
                    stamp,
                    { opacity: 0, scale: 2, rotate: -20 },
                    { opacity: 1, scale: 1, rotate: -8, duration: 0.5, ease: "back.out(2.5)" },
                  );
              },
            });
          }
          if (mark) {
            gsap.fromTo(
              mark,
              { backgroundSize: "0% 42%" },
              {
                backgroundSize: "100% 42%",
                duration: 1.1,
                ease: "power2.inOut",
                scrollTrigger: once,
              },
            );
          }
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="space-y-8 lg:space-y-0">
      {STEPS.map((step, index) => (
        <article
          key={step.word}
          data-step
          className="relative overflow-hidden py-10 lg:py-20"
          aria-labelledby={`langkah-${index + 1}`}
        >
          <p
            data-word
            aria-hidden
            className={cn(
              "pointer-events-none font-stencil text-[clamp(5.5rem,21vw,19rem)] leading-[0.8] font-black whitespace-nowrap opacity-90 select-none",
              index % 2 === 1 && "text-right",
              step.tone,
            )}
          >
            {step.word}
          </p>
          <div
            className={cn(
              "relative mx-auto mt-6 grid max-w-6xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16",
              index % 2 === 1 && "lg:[&>*:first-child]:order-2",
            )}
          >
            <div className="max-w-md lg:pt-6">
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-full border-[3px] border-current font-stencil text-3xl font-black">
                  {index + 1}
                </span>
                <h3
                  id={`langkah-${index + 1}`}
                  className="font-display text-5xl leading-none font-extrabold"
                >
                  {step.title}
                </h3>
              </div>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
            <div
              data-card
              aria-hidden
              className="relative z-10 mx-auto w-full max-w-md lg:-mt-[11vw]"
            >
              {step.card}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function ReadCard() {
  return (
    <div className="rounded-2xl bg-card p-7 text-card-foreground shadow-[0_30px_60px_-28px_rgb(14_24_56/0.45)] ring-1 ring-border">
      <p className="font-display text-3xl font-extrabold">Ownership</p>
      <p className="mt-3 text-[1.05rem] leading-relaxed">
        Setiap nilai di Rust punya{" "}
        <span
          data-mark
          className="bg-[linear-gradient(var(--signal),var(--signal))] bg-[length:100%_42%] bg-[position:0_88%] bg-no-repeat font-semibold"
        >
          tepat satu pemilik
        </span>
        . Saat pemiliknya keluar dari scope, nilainya otomatis dibuang.
      </p>
      <p className="mt-4 font-mono text-sm text-oxide">= catatan: ini inti modul 3</p>
    </div>
  );
}

function Terminal({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-2xl bg-night p-6 font-mono text-[0.85rem] leading-relaxed text-night-foreground shadow-[0_30px_60px_-28px_rgb(0_0_0/0.6)]">
      <div className="mb-4 flex gap-1.5" aria-hidden>
        <span className="size-3 rounded-full bg-flare" />
        <span className="size-3 rounded-full bg-signal" />
        <span className="size-3 rounded-full bg-night-foreground/30" />
      </div>
      {children}
    </div>
  );
}

function TermLine({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span data-term-line className={cn("block whitespace-pre", className)}>
      {children}
    </span>
  );
}

function RunCard() {
  return (
    <Terminal>
      <TermLine>
        <span className="text-signal">$</span> cargo run
      </TermLine>
      <TermLine className="text-[#3fd6a0]">
        {"   Compiling"} <span className="text-night-foreground">halo v0.1.0</span>
      </TermLine>
      <TermLine className="text-[#3fd6a0]">
        {"    Finished"} <span className="text-night-foreground">`dev` profile</span>
      </TermLine>
      <TermLine className="text-[#3fd6a0]">
        {"     Running"} <span className="text-night-foreground">`target/debug/halo`</span>
      </TermLine>
      <TermLine className="mt-2 text-lg font-bold">Halo, Ferris!</TermLine>
    </Terminal>
  );
}

function CheckCard() {
  return (
    <Terminal>
      <TermLine>
        <span className="text-signal">$</span> cargo test
      </TermLine>
      <TermLine>running 3 tests</TermLine>
      <TermLine>
        test cek_kosong ... <span className="text-[#3fd6a0]">ok</span>
      </TermLine>
      <TermLine>
        test cek_satu ... <span className="text-[#3fd6a0]">ok</span>
      </TermLine>
      <TermLine>
        test cek_banyak ... <span className="text-[#3fd6a0]">ok</span>
      </TermLine>
      <TermLine className="mt-2">
        test result: <span className="font-bold text-[#3fd6a0]">ok</span>. 3 passed; 0 failed
      </TermLine>
      <span
        data-stamp
        className="stamp absolute right-5 bottom-5 [animation:none] text-2xl text-[#3fd6a0]"
      >
        LULUS
      </span>
    </Terminal>
  );
}
