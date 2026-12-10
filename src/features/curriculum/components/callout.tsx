import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  note: { label: "Catatan", className: "border-blueprint", tone: "text-blueprint" },
  tip: { label: "Tips", className: "border-verdigris", tone: "text-verdigris" },
  warning: { label: "Perhatian", className: "border-oxide", tone: "text-oxide" },
} as const;

/** Kotak catatan di materi. Muncul seperti stiker saat terlihat (butuh <Reveal> di atasnya). */

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof VARIANTS;
  title?: string;
  children: ReactNode;
}) {
  const variant = VARIANTS[type];
  return (
    <aside
      data-reveal
      className={cn(
        "rounded-r-xl border-l-4 bg-card px-5 py-4 shadow-[0_18px_36px_-28px_rgb(14_24_56/0.5)]",
        variant.className,
      )}
    >
      <p
        className={cn(
          "inline-block -rotate-2 rounded-md border-2 border-current px-2 font-display text-lg leading-snug font-bold",
          variant.tone,
        )}
      >
        {title ?? variant.label}
      </p>
      <div className="mt-2 space-y-3 [&_p]:mt-0">{children}</div>
    </aside>
  );
}
