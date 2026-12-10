import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  note: { label: "Catatan", className: "border-blueprint" },
  tip: { label: "Tips", className: "border-verdigris" },
  warning: { label: "Perhatian", className: "border-oxide" },
} as const;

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
    <aside className={cn("rounded-r-lg border-l-[3px] bg-card px-5 py-4", variant.className)}>
      <p className="font-bold">{title ?? variant.label}</p>
      <div className="mt-1 space-y-3 [&_p]:mt-0">{children}</div>
    </aside>
  );
}
