"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { Draggable, FINE_POINTER, gsap, MOTION_OK, useGSAP } from "@/features/motion/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Peti kargo 3D (CSS murni) bertuliskan Box<T>: berputar pelan, miring mengikuti kursor,
 * bisa diputar dengan diseret, dan terlempar ke atas saat halaman digulir. Hiasan saja.
 * Ukurannya diatur pemakai lewat variabel CSS --crate, misalnya `[--crate:9rem]`.
 */
export function Crate3D({ className }: { className?: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const spin = { angle: -32, drag: 0 };
        gsap.set(cube.current, { rotationX: -18, rotationY: spin.angle });
        const render = () => gsap.set(cube.current, { rotationY: spin.angle + spin.drag });
        let dragging = false;
        const idle = () => {
          if (!dragging) spin.angle += 0.25;
          render();
        };
        gsap.ticker.add(idle);

        const proxy = document.createElement("div");
        const [draggable] = Draggable.create(proxy, {
          trigger: scene.current,
          type: "x",
          inertia: true,
          onPress: () => (dragging = true),
          onDrag() {
            spin.drag = this.x * 0.6;
          },
          onThrowUpdate() {
            spin.drag = this.x * 0.6;
          },
          onRelease() {
            if (!this.isThrowing) dragging = false;
          },
          onThrowComplete: () => (dragging = false),
        });

        gsap.to(scene.current, {
          yPercent: -55,
          rotate: 18,
          ease: "none",
          scrollTrigger: { trigger: scene.current, start: "top 20%", end: "+=700", scrub: 0.8 },
        });

        return () => {
          gsap.ticker.remove(idle);
          draggable.kill();
        };
      });

      mm.add(FINE_POINTER, () => {
        const rotateX = gsap.quickTo(tilt.current, "rotationX", { duration: 0.8, ease: "power3" });
        const rotateZ = gsap.quickTo(tilt.current, "rotationZ", { duration: 0.8, ease: "power3" });
        const move = (event: PointerEvent) => {
          rotateX((event.clientY / window.innerHeight - 0.5) * -26);
          rotateZ((event.clientX / window.innerWidth - 0.5) * 12);
        };
        window.addEventListener("pointermove", move);
        return () => window.removeEventListener("pointermove", move);
      });

      return () => mm.revert();
    },
    { scope: scene },
  );

  return (
    <div
      ref={scene}
      aria-hidden
      className={cn(
        "size-(--crate) cursor-grab touch-pan-y select-none active:cursor-grabbing",
        className,
      )}
      style={{ perspective: "1100px" }}
    >
      <div ref={tilt} className="size-full transform-3d">
        <div
          ref={cube}
          className="relative size-full transform-3d"
          style={{ transform: "rotateX(-18deg) rotateY(-32deg)" }}
        >
          <Face transform="rotateY(0deg)" className="bg-cobalt text-cobalt-foreground">
            <span className="font-display text-[1.45em] font-extrabold">Box&lt;T&gt;</span>
          </Face>
          <Face transform="rotateY(90deg)" className="bg-flare text-flare-foreground">
            <span className="font-mono text-[2.2em] font-bold">&amp;</span>
          </Face>
          <Face transform="rotateY(180deg)" className="bg-signal text-signal-foreground">
            <span className="font-mono text-[1.3em] font-bold">&apos;a</span>
          </Face>
          <Face transform="rotateY(-90deg)" className="bg-flare text-flare-foreground">
            <span className="font-mono text-[1.1em] font-bold">mut</span>
          </Face>
          <Face transform="rotateX(90deg)" className="bg-signal text-signal-foreground">
            <span className="font-stencil text-[1.1em] font-black">cargo</span>
          </Face>
          <Face transform="rotateX(-90deg)" className="bg-cobalt" />
        </div>
      </div>
    </div>
  );
}

function Face({
  transform,
  className,
  children,
}: {
  transform: string;
  className: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 grid place-items-center rounded-[0.6rem] text-[calc(var(--crate)/6)] backface-hidden",
        "shadow-[inset_0_0_0_0.45em_rgb(0_0_0/0.13),inset_0_0_0_0.6em_rgb(255_255_255/0.08)]",
        className,
      )}
      style={{ transform: `${transform} translateZ(calc(var(--crate) / 2))` } as CSSProperties}
    >
      {children}
    </div>
  );
}
