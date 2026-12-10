"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { InlineMarkdown } from "@/components/inline-markdown";
import {
  DESKTOP_MOTION,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/features/motion/lib/gsap";
import { cn } from "@/lib/utils";

const STEPS = [
  '`let s1 = String::from("halo")` membuat sebuah `String`. Variabel `s1` menjadi pemiliknya.',
  "`let s2 = s1` tidak menyalin isinya. Kepemilikan pindah ke `s2`, dan `s1` tidak boleh dipakai lagi.",
  "Memakai `s1` setelah dipindah membuat kompilator menolak program dengan error E0382.",
  "Perbaikannya: pinjam dengan `&s1`. `s2` hanya memegang referensi, sedangkan `s1` tetap pemiliknya.",
] as const;

const LABELS = ["step1", "step2", "step3", "step4"] as const;

/** Kebalikan DESKTOP_MOTION: layar kecil, atau pengguna memilih mengurangi gerak. */
const STEPPED = `not all and ${DESKTOP_MOTION}`;

/**
 * Peragaan ownership dalam empat langkah. Di desktop bagian ini dipin dan digerakkan oleh
 * scroll; di layar kecil dan saat gerak dikurangi, pembaca maju dengan tombol langkah.
 * Panggungnya hiasan (aria-hidden); penjelasan lengkapnya ada di daftar keterangan.
 */
export function OwnershipStory() {
  const root = useRef<HTMLElement>(null);
  const control = useRef<{ goTo: (index: number) => void } | null>(null);
  const [step, setStep] = useState(0);

  useGSAP(
    () => {
      const section = root.current;
      if (!section) return;
      section.dataset.enhanced = "true";
      const q = gsap.utils.selector(section);
      const [stage, crate, slot1, slot2, moved, ticket, errorTag, okTag, highlight, pre] = [
        "[data-stage]",
        "[data-crate]",
        "[data-slot='s1']",
        "[data-slot='s2']",
        "[data-moved]",
        "[data-ticket]",
        "[data-error]",
        "[data-ok]",
        "[data-highlight]",
        "pre",
      ].map((selector) => q(selector)[0] as HTMLElement);
      const lines = q("[data-line]") as HTMLElement[];
      const captions = q("[data-caption]") as HTMLElement[];
      const lineTop = (i: number) => pre.offsetTop + lines[i].offsetTop;

      gsap.set(captions.slice(1), { opacity: 0, y: 14 });
      gsap.set(highlight, { y: lineTop(0), height: lines[0].offsetHeight });

      const caption = (from: number, to: number) =>
        gsap
          .timeline()
          .to(captions[from], { opacity: 0, y: -14, duration: 0.3 })
          .to(captions[to], { opacity: 1, y: 0, duration: 0.4 }, "<0.15");

      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: "power3.inOut" } });
      tl.fromTo(
        crate,
        { y: () => -stage.offsetHeight * 0.9, rotate: -24, opacity: 0 },
        { y: 0, rotate: 0, opacity: 1, duration: 0.9, ease: "bounce.out" },
      )
        .addLabel(LABELS[0])
        // Langkah 2: nilai berpindah ke s2, s1 ditandai sudah dipindah.
        .to(highlight, { y: () => lineTop(1) }, "+=0.35")
        .add(caption(0, 1), "<")
        .to(crate, { x: () => slot2.offsetLeft - slot1.offsetLeft, duration: 0.9 }, "<")
        .to(slot1, { opacity: 0.5 }, "<0.3")
        .fromTo(
          moved,
          { opacity: 0, scale: 1.8 },
          { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" },
        )
        .addLabel(LABELS[1])
        // Langkah 3: s1 dipakai lagi, kompilator menolak.
        .to(highlight, { y: () => lineTop(2) }, "+=0.35")
        .add(caption(1, 2), "<")
        .fromTo(
          errorTag,
          { opacity: 0, y: -18, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, ease: "back.out(2)" },
          "<0.1",
        )
        .to(stage, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.45, ease: "none" })
        .addLabel(LABELS[2])
        // Langkah 4: pinjam dengan &, nilai kembali ke s1.
        .to(highlight, { y: () => lineTop(1) }, "+=0.35")
        .add(caption(2, 3), "<")
        .to("[data-old]", { opacity: 0, y: -8, duration: 0.3 }, "<")
        .fromTo("[data-new]", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, "<0.15")
        .to(errorTag, { opacity: 0, y: -12, duration: 0.3 }, "<")
        .to(moved, { opacity: 0, scale: 0.6, duration: 0.3 }, "<")
        .to(crate, { x: 0, duration: 0.9 }, "<")
        .to(slot1, { opacity: 1 }, "<")
        .fromTo(okTag, { opacity: 0, y: 18 }, { opacity: 1, y: 0, ease: "back.out(2)" }, ">-0.3")
        .fromTo(
          ticket,
          { opacity: 0, scale: 0.4, rotate: 30 },
          { opacity: 1, scale: 1, rotate: -6, ease: "back.out(2)" },
          "<",
        )
        .fromTo(
          "[data-arrow]",
          { strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: 0, opacity: 1, duration: 0.7 },
          ">-0.2",
        )
        .addLabel(LABELS[3]);

      const times = LABELS.map((label) => tl.labels[label]);
      tl.eventCallback("onUpdate", () => {
        const t = tl.time();
        setStep(
          Math.max(
            0,
            times.findLastIndex((time) => t >= time - 0.3),
          ),
        );
      });

      const mm = gsap.matchMedia();
      mm.add(DESKTOP_MOTION, () => {
        const trigger = ScrollTrigger.create({
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.6}`,
          pin: q("[data-pin]")[0],
          scrub: 0.8,
          animation: tl,
          invalidateOnRefresh: true,
          snap: { snapTo: "labelsDirectional", duration: { min: 0.2, max: 0.7 }, delay: 0.12 },
        });
        control.current = {
          goTo: (index) =>
            window.scrollTo({ top: trigger.labelToScroll(LABELS[index]), behavior: "smooth" }),
        };
      });
      mm.add(STEPPED, () => {
        const reduce = prefersReducedMotion();
        const play = (index: number) => {
          if (reduce) tl.seek(LABELS[index]);
          else tl.tweenTo(LABELS[index], { duration: 1.4, ease: "power1.inOut" });
        };
        ScrollTrigger.create({
          trigger: section,
          start: "top 70%",
          once: true,
          onEnter: () => play(0),
        });
        control.current = { goTo: play };
      });

      return () => {
        mm.revert();
        control.current = null;
      };
    },
    { scope: root },
  );

  const goTo = (index: number) =>
    control.current?.goTo(Math.min(Math.max(index, 0), STEPS.length - 1));

  return (
    <section
      ref={root}
      aria-labelledby="ownership-title"
      className="group/story relative bg-cobalt text-cobalt-foreground"
    >
      <div
        data-pin
        className="mx-auto grid min-h-dvh max-w-7xl content-center items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14 lg:pt-20 lg:pb-10"
      >
        <div>
          <h2
            id="ownership-title"
            className="font-display text-[clamp(2.75rem,6vw,5rem)] leading-[0.88] font-extrabold text-balance"
          >
            Ownership dalam empat langkah
          </h2>
          <p className="mt-4 max-w-[46ch] text-lg text-cobalt-foreground/80">
            Konsep yang paling sering membuat pemula Rust tersandung, diperagakan baris demi baris.
          </p>

          <div className="relative mt-8 overflow-hidden rounded-xl bg-night text-night-foreground shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)]">
            <div
              data-highlight
              aria-hidden
              className="absolute inset-x-0 top-0 h-8 border-l-4 border-flare bg-white/8"
            />
            <pre className="relative overflow-x-auto px-5 py-4 font-mono text-[0.95rem] leading-[2.1]">
              <code>
                <Line>
                  <Kw>let</Kw> s1 = String::<Fn>from</Fn>(<Str>&quot;halo&quot;</Str>);
                </Line>
                <Line>
                  <span data-old className="inline-block">
                    <Kw>let</Kw> s2 = s1;
                  </span>
                  <span data-new aria-hidden className="absolute left-5 inline-block opacity-0">
                    <Kw>let</Kw> s2 = <span className="font-bold text-signal">&amp;</span>s1;
                  </span>
                </Line>
                <Line>
                  <Fn>println!</Fn>(<Str>&quot;{"{s1}"}&quot;</Str>);
                </Line>
              </code>
            </pre>
          </div>

          <ol className="mt-6 space-y-3 group-data-[enhanced]/story:grid group-data-[enhanced]/story:space-y-0">
            {STEPS.map((text, index) => (
              <li
                key={index}
                data-caption
                className="flex gap-3 text-[1.05rem] leading-relaxed group-data-[enhanced]/story:col-start-1 group-data-[enhanced]/story:row-start-1 [&_code]:bg-white/15 [&_code]:text-inherit"
              >
                <span className="font-stencil text-2xl leading-none font-black text-signal">
                  {index + 1}
                </span>
                <InlineMarkdown text={text} />
              </li>
            ))}
          </ol>

          <div className="mt-6 hidden items-center gap-2 group-data-[enhanced]/story:flex">
            <StepButton
              label="Langkah sebelumnya"
              disabled={step === 0}
              onClick={() => goTo(step - 1)}
            >
              <ChevronLeftIcon className="size-5" />
            </StepButton>
            {STEPS.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Langkah ${index + 1}`}
                aria-current={step === index ? "step" : undefined}
                onClick={() => goTo(index)}
                className="h-2.5 w-2.5 rounded-full bg-cobalt-foreground/30 transition-all duration-500 hover:bg-cobalt-foreground/60 aria-[current=step]:w-8 aria-[current=step]:bg-signal"
              />
            ))}
            <StepButton
              label="Langkah berikutnya"
              disabled={step === STEPS.length - 1}
              onClick={() => goTo(step + 1)}
            >
              <ChevronRightIcon className="size-5" />
            </StepButton>
          </div>
        </div>

        <Stage />
      </div>
    </section>
  );
}

function Stage() {
  return (
    <div
      data-stage
      aria-hidden
      className="relative aspect-[5/4] w-full rounded-2xl border-2 border-cobalt-foreground/25 bg-white/5 font-mono select-none"
    >
      <Slot name="s1" className="left-[6%]" />
      <Slot name="s2" className="left-[56%]" />

      <span
        data-moved
        className="stamp absolute bottom-[56%] left-[25%] -translate-x-1/2 [animation:none] text-sm text-flare opacity-0 sm:text-xl"
      >
        DIPINDAH
      </span>

      <div
        data-crate
        className="absolute bottom-[17%] left-[12%] grid aspect-[1/0.85] w-[26%] place-items-center rounded-lg bg-signal text-signal-foreground shadow-[inset_0_0_0_0.4rem_rgb(0_0_0/0.12),0_18px_30px_-16px_rgb(0_0_0/0.6)]"
      >
        <span className="text-center leading-tight">
          <span className="block font-stencil text-[clamp(1rem,2.4vw,1.75rem)] font-black">
            String
          </span>
          <span className="block text-[clamp(0.7rem,1.3vw,1rem)]">&quot;halo&quot;</span>
        </span>
      </div>

      <div
        data-ticket
        className="absolute bottom-[21%] left-[63%] grid w-[24%] place-items-center rounded-md bg-flare py-[3%] text-[clamp(0.9rem,2vw,1.5rem)] font-bold text-flare-foreground opacity-0 [clip-path:polygon(0_0,100%_0,100%_35%,94%_50%,100%_65%,100%_100%,0_100%,0_65%,6%_50%,0_35%)]"
      >
        &amp;s1
      </div>

      <svg
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
        viewBox="0 0 100 80"
      >
        <path
          data-arrow
          // Ujung bulat tetap tergambar sebagai titik meski panjang garisnya nol, jadi
          // sembunyikan juga lewat opacity sampai panahnya digambar.
          opacity={0}
          d="M 66 50 C 62 30, 44 28, 40 44"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
          fill="none"
          stroke="var(--signal)"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
      </svg>

      <div
        data-error
        className="absolute top-[6%] left-1/2 w-[90%] -translate-x-1/2 rounded-lg bg-night px-[4%] py-[3%] text-[clamp(0.65rem,1.35vw,0.95rem)] leading-snug opacity-0 shadow-xl"
      >
        <span className="font-bold text-flare">error[E0382]</span>
        <span className="text-night-foreground">: borrow of moved value: `s1`</span>
      </div>
      <div
        data-ok
        className="absolute top-[6%] left-1/2 w-[90%] -translate-x-1/2 rounded-lg bg-[#0b7a57] px-[4%] py-[3%] text-[clamp(0.7rem,1.4vw,1rem)] font-bold text-white opacity-0 shadow-xl"
      >
        Berhasil dikompilasi. s1 tetap pemiliknya.
      </div>
    </div>
  );
}

function Slot({ name, className }: { name: string; className: string }) {
  return (
    <div
      data-slot={name}
      className={cn(
        "absolute bottom-[8%] h-[44%] w-[38%] rounded-xl border-2 border-dashed border-cobalt-foreground/55",
        className,
      )}
    >
      <span className="absolute -top-3.5 left-3 rounded-md bg-cobalt-foreground px-2 text-sm font-bold text-cobalt">
        {name}
      </span>
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full border-2 border-cobalt-foreground/40 transition-colors hover:border-signal hover:text-signal disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function Line({ children }: { children: ReactNode }) {
  return (
    <span data-line className="relative block whitespace-pre">
      {children}
    </span>
  );
}
function Kw({ children }: { children: ReactNode }) {
  return <span className="text-flare">{children}</span>;
}
function Fn({ children }: { children: ReactNode }) {
  return <span className="text-[#9db4ff]">{children}</span>;
}
function Str({ children }: { children: ReactNode }) {
  return <span className="text-signal">{children}</span>;
}
