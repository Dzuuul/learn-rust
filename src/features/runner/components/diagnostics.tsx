import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { classifyLine, splitGutter, type LineKind } from "../lib/diagnostics";

const LINE_STYLE: Record<LineKind, string> = {
  error: "text-oxide font-bold",
  warning: "text-ochre font-bold",
  note: "text-blueprint",
  location: "text-muted-foreground",
  marker: "text-oxide",
  source: "text-foreground",
  plain: "text-foreground",
};

/**
 * Menampilkan output kompilator Rust apa adanya, diberi warna seperti di terminal.
 * Baris muncul bergiliran dan penanda ^^^ digambar perlahan (lihat .diagnostics-animated).
 */
export function Diagnostics({ text, className }: { text: string; className?: string }) {
  return (
    <pre
      className={cn(
        "diagnostics-animated overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed",
        className,
      )}
    >
      {text.split("\n").map((line, index) => {
        const kind = classifyLine(line);
        const parts = kind === "marker" || kind === "source" ? splitGutter(line) : null;
        return (
          <span
            key={index}
            data-kind={kind}
            style={{ "--i": index } as CSSProperties}
            className={cn("block min-h-[1lh]", LINE_STYLE[kind])}
          >
            {parts ? (
              <>
                <span className="font-bold text-blueprint">{parts.gutter}</span>
                {parts.rest}
              </>
            ) : (
              line
            )}
          </span>
        );
      })}
    </pre>
  );
}
