"use client";

import { useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { gsap, prefersReducedMotion } from "@/features/motion/lib/gsap";
import { Diagnostics } from "@/features/runner/components/diagnostics";
import { StatusBadge } from "@/features/runner/components/status-badge";

type Props = {
  brokenHtml: string;
  fixedHtml: string;
  compilerError: string;
  fixedOutput: string;
};

/** Tempat & mendarat: argumen `nama` pada `panjang(nama)`, baris ke-7 contoh kode. */
const TARGET_LINE = 6;
const TARGET_TOKEN = "nama";

export function CompilerDemoToggle({ brokenHtml, fixedHtml, compilerError, fixedOutput }: Props) {
  const [fixed, setFixed] = useState(false);
  const [flying, setFlying] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const code = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function findTarget(): Element | null {
    const line = code.current?.querySelectorAll(".line")[TARGET_LINE];
    if (!line) return null;
    return [...line.querySelectorAll("span")].find((s) => s.textContent === TARGET_TOKEN) ?? line;
  }

  function flashFixedLine() {
    requestAnimationFrame(() => {
      code.current?.querySelectorAll(".line")[TARGET_LINE]?.classList.add("flash-line");
    });
  }

  function toggle() {
    if (fixed) {
      setFixed(false);
      return;
    }
    const target = findTarget();
    if (prefersReducedMotion() || !target || !figure.current || !chip.current || !button.current) {
      setFixed(true);
      return;
    }

    // & terbang melengkung dari tombol ke argumen, lalu kodenya diganti versi yang benar.
    const base = figure.current.getBoundingClientRect();
    const from = button.current.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const start = {
      x: from.left - base.left + from.width / 2,
      y: from.top - base.top + from.height / 2,
    };
    const end = { x: to.left - base.left - 2, y: to.top - base.top + to.height / 2 };
    const peak = Math.min(start.y, end.y) - 90;

    setFlying(true);
    gsap
      .timeline({
        onComplete: () => {
          setFlying(false);
          setFixed(true);
          flashFixedLine();
        },
      })
      .set(chip.current, {
        ...start,
        xPercent: -50,
        yPercent: -50,
        scale: 0.5,
        rotate: -40,
        opacity: 1,
      })
      .to(chip.current, { x: end.x, rotate: 320, duration: 0.75, ease: "power2.inOut" })
      .to(chip.current, { y: peak, scale: 1.6, duration: 0.36, ease: "power2.out" }, "<")
      .to(chip.current, { y: end.y, scale: 1, duration: 0.39, ease: "power2.in" }, ">")
      .to(chip.current, { scaleX: 1.5, scaleY: 0.6, duration: 0.08 })
      .to(chip.current, { scaleX: 1, scaleY: 1, opacity: 0, duration: 0.2 });
  }

  return (
    <figure
      ref={figure}
      className="relative min-w-0 overflow-hidden rounded-xl border bg-code shadow-[0_2px_0_var(--border),0_30px_60px_-30px_rgb(14_24_56/0.45)]"
    >
      <figcaption className="flex items-center justify-between gap-3 border-b px-4 py-2.5 text-sm">
        <span className="font-mono font-semibold">src/main.rs</span>
        <Button
          ref={button}
          size="sm"
          variant={fixed ? "ghost" : "default"}
          onClick={toggle}
          disabled={flying}
        >
          {fixed ? "Kembalikan kode yang error" : "Perbaiki dengan &"}
        </Button>
      </figcaption>

      <div
        ref={code}
        className="[&_pre]:overflow-x-auto [&_pre]:!bg-transparent [&_pre]:px-4 [&_pre]:py-3 [&_pre]:font-mono [&_pre]:text-[0.8125rem] [&_pre]:leading-relaxed"
        dangerouslySetInnerHTML={{ __html: fixed ? fixedHtml : brokenHtml }}
      />

      <div className="border-t" aria-live="polite">
        <div className="flex items-center justify-between px-4 pt-2.5">
          <StatusBadge tone={fixed ? "success" : "error"}>
            {fixed ? "Berhasil dijalankan" : "Gagal dikompilasi"}
          </StatusBadge>
          {fixed && (
            <span
              className="stamp text-base text-verdigris"
              style={{ "--stamp-rotate": "-6deg" } as CSSProperties}
            >
              LOLOS
            </span>
          )}
        </div>
        {fixed ? (
          <pre className="animate-line-in px-4 py-3 font-mono text-[0.8125rem]">{fixedOutput}</pre>
        ) : (
          <Diagnostics text={compilerError} />
        )}
      </div>

      <span
        ref={chip}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 grid size-9 place-items-center rounded-lg bg-flare font-mono text-xl font-bold text-flare-foreground opacity-0 shadow-lg"
      >
        &amp;
      </span>
    </figure>
  );
}
