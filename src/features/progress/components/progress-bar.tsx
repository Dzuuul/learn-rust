import { cn } from "@/lib/utils";

export function ProgressBar({
  percent,
  label,
  className,
}: {
  percent: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-2 overflow-hidden rounded-full bg-secondary", className)}
    >
      <div
        className="animate-fill-x h-full rounded-full bg-verdigris"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
