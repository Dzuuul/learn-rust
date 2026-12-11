import { ArrowRightIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { VISUALS } from "./specs";
import type { BranchVisual, ChainVisual, LanesVisual, MemoryVisual, Tone } from "./types";

const TONE: Record<Tone, string> = {
  own: "border-verdigris bg-verdigris/12",
  borrow: "border-cobalt bg-cobalt/12",
  active: "border-flare bg-flare/12",
  warn: "border-ochre bg-ochre/15",
  error: "border-oxide bg-oxide/12",
  idle: "border-foreground/25 bg-secondary",
};

const ROLE_TONE: Record<
  MemoryVisual["frames"][number]["groups"][number]["owners"][number]["role"],
  string
> = {
  pemilik: TONE.own,
  pinjam: TONE.borrow,
  "pinjam mutable": TONE.active,
  gone: "border-dashed border-oxide/70 opacity-70",
};

const box = "rounded-lg border-2 px-3 py-1.5";
const mono = "font-mono text-[0.8125rem] leading-snug";

/** Diagram pelajaran: teks biasa (bukan gambar), jadi terbaca di ponsel dan oleh pembaca layar. */
export function Visual({ id }: { id: string }) {
  const spec = VISUALS[id];
  if (!spec) throw new Error(`Diagram "${id}" tidak ada di features/visuals/specs.ts`);

  return (
    <figure className="viz my-8 rounded-2xl border-2 border-foreground/15 bg-card p-4 sm:p-5">
      <figcaption className="mb-4">
        <span className="block font-display text-2xl leading-tight font-extrabold">
          {spec.title}
        </span>
        <span className="mt-1 block text-sm text-muted-foreground">{spec.caption}</span>
      </figcaption>
      {spec.kind === "memory" && <Memory {...spec} />}
      {spec.kind === "branch" && <Branch {...spec} />}
      {spec.kind === "chain" && <Chain {...spec} />}
      {spec.kind === "lanes" && <Lanes {...spec} />}
    </figure>
  );
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Memory({ frames }: MemoryVisual) {
  return (
    <ol className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
      {frames.map((frame, index) => (
        <li
          key={frame.code}
          className="viz-item space-y-3 rounded-xl bg-background p-3"
          style={order(index)}
        >
          <p className={cn(mono, "font-semibold")}>{frame.code}</p>
          {frame.groups.map((group) => (
            <div
              key={group.target.label}
              className="grid grid-cols-[minmax(0,3fr)_auto_minmax(0,2fr)] items-center gap-2"
            >
              <ul className="space-y-1.5">
                {group.owners.map((owner) => (
                  <li key={owner.name} className={cn(box, ROLE_TONE[owner.role])}>
                    <span
                      className={cn(
                        "block font-mono text-xs leading-snug [overflow-wrap:anywhere]",
                        owner.role === "gone" && "line-through",
                      )}
                    >
                      {owner.name}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {owner.note ?? owner.role}
                    </span>
                  </li>
                ))}
              </ul>
              <span aria-hidden className="viz-wire" />
              <p className={cn(box, "border-foreground bg-card px-2 text-center")}>
                <span className="sr-only">menunjuk ke </span>
                <span className={cn(mono, "block font-semibold break-words")}>
                  {group.target.label}
                </span>
                <span className="block text-xs text-muted-foreground">{group.target.note}</span>
              </p>
            </div>
          ))}
        </li>
      ))}
    </ol>
  );
}

function Branch({ input, arms }: BranchVisual) {
  return (
    <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <p
        className={cn(
          box,
          mono,
          "viz-item border-foreground bg-background py-3 font-semibold break-words",
        )}
      >
        {input}
      </p>
      <span aria-hidden className="viz-wire hidden md:block" />
      <ul className="space-y-2">
        {arms.map((arm, index) => (
          <li
            key={arm.when}
            className={cn(box, TONE[arm.tone], "viz-item")}
            style={order(index + 1)}
          >
            <span className={cn(mono, "block font-semibold break-words")}>{arm.when}</span>
            <span className="block text-sm">{arm.then}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chain({ steps }: ChainVisual) {
  return (
    <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {steps.map((step, index) => (
        <li
          key={step.label}
          className="viz-item flex flex-col items-center gap-2 sm:flex-row"
          style={order(index)}
        >
          {index > 0 && (
            <ArrowRightIcon
              aria-hidden
              className="size-5 shrink-0 rotate-90 opacity-60 sm:rotate-0"
            />
          )}
          <span className={cn(box, TONE[step.tone], "w-full text-center sm:w-auto")}>
            <span className={cn(mono, "block font-semibold")}>{step.label}</span>
            {step.note && <span className="block text-xs text-muted-foreground">{step.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Lanes({ axis, lanes }: LanesVisual) {
  const columns = { gridTemplateColumns: `repeat(${axis.length}, minmax(0, 1fr))` };
  // Di ponsel kolomnya sempit: huruf dikecilkan agar seluruh lini waktu terlihat tanpa digeser.
  const small = "text-[0.68rem] leading-tight [overflow-wrap:anywhere] sm:text-[0.8125rem]";

  return (
    <div className="space-y-2">
      <div aria-hidden className="grid gap-1" style={columns}>
        {axis.map((label) => (
          <span
            key={label}
            className={cn(
              "border-l-2 border-foreground/20 pl-1 font-mono text-muted-foreground",
              small,
            )}
          >
            {label}
          </span>
        ))}
      </div>
      {lanes.map((lane, laneIndex) => (
        <div key={lane.label}>
          <p className={cn(mono, "mb-1 font-semibold")}>{lane.label}</p>
          <ul className="grid gap-1" style={columns}>
            {lane.bars.map((bar, barIndex) => (
              <li
                key={bar.text + bar.from}
                className={cn(
                  "viz-bar rounded-lg border-2 px-1 py-1.5 text-center sm:px-3",
                  TONE[bar.tone],
                  small,
                )}
                style={{
                  gridColumn: `${bar.from} / ${bar.to + 1}`,
                  gridRow: 1,
                  ...order(laneIndex + barIndex),
                }}
              >
                {bar.text}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
