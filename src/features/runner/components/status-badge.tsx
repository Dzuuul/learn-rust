import { cn } from "@/lib/utils";

const TONE = {
  success: "bg-verdigris",
  error: "bg-oxide",
  warning: "bg-ochre",
  expected: "bg-cobalt",
  pending: "bg-muted-foreground animate-pulse",
} as const;

export function StatusBadge({
  tone,
  children,
}: {
  tone: keyof typeof TONE;
  children: React.ReactNode;
}) {
  return (
    <span className="flex items-center gap-2 text-[0.8125rem] font-semibold">
      <span aria-hidden className={cn("size-2 rounded-full", TONE[tone])} />
      {children}
    </span>
  );
}
